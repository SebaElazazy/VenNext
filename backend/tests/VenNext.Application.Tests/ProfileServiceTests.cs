using Moq;
using VenNext.Application.Interfaces.Repositories;
using VenNext.Application.Services;
using VenNext.Domain.Entities;
using VenNext.Domain.Enums;
using Xunit;

namespace VenNext.Application.Tests;

public sealed class ProfileServiceTests
{
    [Fact]
    public async Task CreateProfileAsync_CreatesInvestorProfileForInvestorAccount()
    {
        var repository = new Mock<IUserProfileRepository>();
        var userId = Guid.NewGuid();
        UserProfile? createdProfile = null;
        repository.Setup(item => item.GetWithInvestorProfileAsync(userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(() => createdProfile);
        repository.Setup(item => item.EmailExistsAsync("investor@example.com", userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(false);
        repository.Setup(item => item.AddAsync(It.IsAny<UserProfile>(), It.IsAny<CancellationToken>()))
            .Callback<UserProfile, CancellationToken>((profile, _) => createdProfile = profile)
            .Returns(Task.CompletedTask);
        repository.Setup(item => item.SaveChangesAsync(It.IsAny<CancellationToken>()))
            .ReturnsAsync(1);

        var result = await new ProfileService(repository.Object).CreateProfileAsync(
            userId,
            "investor@example.com",
            new("Investor Name", "Investor Org", 3, "Investor"));

        Assert.NotNull(createdProfile?.InvestorProfile);
        Assert.Equal(userId, createdProfile.InvestorProfile.UserId);
        Assert.Equal(createdProfile.InvestorProfile.Id, result.InvestorProfileId);
        repository.Verify(item => item.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task UpdateInvestorPhotoAsync_RejectsAFileOwnedByAnotherUser()
    {
        var repository = new Mock<IUserProfileRepository>();
        var userId = Guid.NewGuid();
        var file = new FileAsset
        {
            Id = Guid.NewGuid(),
            OwnerId = Guid.NewGuid(),
            Bucket = "vennext-files",
            Path = $"profiles/{userId}/photo.png",
            ContentType = "image/png",
        };
        repository.Setup(item => item.GetWithInvestorProfileAsync(userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(new UserProfile { Id = userId });
        repository.Setup(item => item.GetFileAssetByIdAsync(file.Id, It.IsAny<CancellationToken>()))
            .ReturnsAsync(file);

        var service = new ProfileService(repository.Object);

        await Assert.ThrowsAsync<UnauthorizedAccessException>(() =>
            service.UpdateInvestorPhotoAsync(userId, file.Id));
        repository.Verify(item => item.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task GetOwnedFileAssetAsync_RejectsFilesOutsideTheAuthenticatedUsersPath()
    {
        var repository = new Mock<IUserProfileRepository>();
        var userId = Guid.NewGuid();
        var file = new FileAsset
        {
            Id = Guid.NewGuid(),
            OwnerId = userId,
            Bucket = "vennext-files",
            Path = $"profiles/{Guid.NewGuid()}/private.png",
            ContentType = "image/png",
        };
        repository.Setup(item => item.GetFileAssetByIdAsync(file.Id, It.IsAny<CancellationToken>()))
            .ReturnsAsync(file);

        var service = new ProfileService(repository.Object);

        await Assert.ThrowsAsync<UnauthorizedAccessException>(() =>
            service.GetOwnedFileAssetAsync(userId, file.Id));
    }

    [Fact]
    public async Task GetOwnedFileAssetAsync_AcceptsUserIdFirstStoragePaths()
    {
        var repository = new Mock<IUserProfileRepository>();
        var userId = Guid.NewGuid();
        var file = new FileAsset
        {
            Id = Guid.NewGuid(),
            OwnerId = userId,
            Bucket = "vennext-files",
            Path = $"{userId}/profiles/photo.png",
            ContentType = "image/png",
        };
        repository.Setup(item => item.GetFileAssetByIdAsync(file.Id, It.IsAny<CancellationToken>()))
            .ReturnsAsync(file);

        var result = await new ProfileService(repository.Object).GetOwnedFileAssetAsync(userId, file.Id);

        Assert.Equal(file.Path, result.Path);
    }

    [Fact]
    public async Task RegisterFileAssetAsync_AcceptsPrivateDealPdfWithinTheBucketLimit()
    {
        var repository = new Mock<IUserProfileRepository>();
        var userId = Guid.NewGuid();
        repository.Setup(item => item.AddFileAssetAsync(It.IsAny<FileAsset>(), It.IsAny<CancellationToken>()))
            .Returns(Task.CompletedTask);
        repository.Setup(item => item.SaveChangesAsync(It.IsAny<CancellationToken>()))
            .ReturnsAsync(1);
        var service = new ProfileService(repository.Object);

        var result = await service.RegisterFileAssetAsync(userId, new(
            $"{userId}/deals/contract.pdf",
            "contract.pdf",
            "application/pdf",
            20 * 1024 * 1024));

        Assert.Equal($"{userId}/deals/contract.pdf", result.Path);
        repository.Verify(item => item.AddFileAssetAsync(
            It.Is<FileAsset>(asset => asset.Bucket == "vennext-files" && asset.OwnerId == userId),
            It.IsAny<CancellationToken>()), Times.Once);
    }

    [Theory]
    [InlineData("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")]
    [InlineData("application/vnd.openxmlformats-officedocument.wordprocessingml.document")]
    public async Task RegisterFileAssetAsync_RejectsDealTypesTheBucketDoesNotAllow(string contentType)
    {
        var repository = new Mock<IUserProfileRepository>();
        var userId = Guid.NewGuid();
        var service = new ProfileService(repository.Object);

        await Assert.ThrowsAsync<ArgumentException>(() => service.RegisterFileAssetAsync(userId, new(
            $"{userId}/deals/unsupported",
            "unsupported",
            contentType,
            1024)));

        repository.Verify(item => item.AddFileAssetAsync(
            It.IsAny<FileAsset>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task RegisterFileAssetAsync_RejectsDealPdfsAboveTheBucketLimit()
    {
        var repository = new Mock<IUserProfileRepository>();
        var userId = Guid.NewGuid();
        var service = new ProfileService(repository.Object);

        await Assert.ThrowsAsync<ArgumentException>(() => service.RegisterFileAssetAsync(userId, new(
            $"{userId}/deals/oversized.pdf",
            "oversized.pdf",
            "application/pdf",
            20 * 1024 * 1024 + 1)));

        repository.Verify(item => item.AddFileAssetAsync(
            It.IsAny<FileAsset>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task UpsertInvestorProfileAsync_CreatesMissingProfileForAnExistingInvestorUser()
    {
        var repository = new Mock<IUserProfileRepository>();
        var userId = Guid.NewGuid();
        var profile = new UserProfile
        {
            Id = userId,
            Role = UserRole.Investor,
        };
        repository.Setup(item => item.GetWithInvestorProfileAsync(userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(profile);
        repository.Setup(item => item.SaveChangesAsync(It.IsAny<CancellationToken>()))
            .ReturnsAsync(1);

        var result = await new ProfileService(repository.Object).UpsertInvestorProfileAsync(userId, new(
            "Investor background",
            null,
            0,
            0,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null));

        Assert.NotNull(profile.InvestorProfile);
        Assert.Equal(userId, result.UserId);
        repository.Verify(item => item.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task UpsertInvestorProfileAsync_ReplacingPreferredIndustriesPreservesExpertise()
    {
        var repository = new Mock<IUserProfileRepository>();
        var userId = Guid.NewGuid();
        var originalExpertise = new InvestorIndustry
        {
            CategoryId = 4,
            Kind = IndustryLinkKind.Expertise,
            Category = new Category { Id = 4, Name = "Health" },
        };
        var profile = new UserProfile
        {
            Id = userId,
            InvestorProfile = new InvestorProfile
            {
                UserId = userId,
                Industries = [originalExpertise],
            },
        };
        repository.Setup(item => item.GetWithInvestorProfileAsync(userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(profile);
        repository.Setup(item => item.SaveChangesAsync(It.IsAny<CancellationToken>()))
            .Callback(() =>
            {
                foreach (var industry in profile.InvestorProfile!.Industries.Where(industry => industry.Category is null))
                    industry.Category = new Category { Id = industry.CategoryId, Name = "Category " + industry.CategoryId };
            })
            .ReturnsAsync(1);

        await new ProfileService(repository.Object).UpsertInvestorProfileAsync(userId, new(
            "Background",
            null,
            0,
            0,
            [2],
            null,
            null,
            null,
            null,
            null,
            null,
            null));

        Assert.Contains(profile.InvestorProfile!.Industries, industry => industry.Kind == IndustryLinkKind.Expertise && industry.CategoryId == 4);
        Assert.Contains(profile.InvestorProfile.Industries, industry => industry.Kind == IndustryLinkKind.Preferred && industry.CategoryId == 2);
    }
}
