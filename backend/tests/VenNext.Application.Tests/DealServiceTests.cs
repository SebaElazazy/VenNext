using Moq;
using VenNext.Application.DTOs;
using VenNext.Application.Interfaces.Repositories;
using VenNext.Application.Services;
using VenNext.Domain.Entities;
using VenNext.Domain.Enums;
using Xunit;

namespace VenNext.Application.Tests;

public sealed class DealServiceTests
{
    [Fact]
    public async Task AddFileAsync_AssociatesAnOwnedPrivateAssetWithBothParties()
    {
        var deals = new Mock<IDealRepository>();
        var profiles = new Mock<IUserProfileRepository>();
        var dealId = Guid.NewGuid();
        var uploaderId = Guid.NewGuid();
        var asset = BuildAsset(uploaderId);
        var deal = BuildDeal(dealId, Guid.NewGuid(), uploaderId);
        deals.Setup(repository => repository.GetDealRoomAsync(dealId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(deal);
        deals.Setup(repository => repository.SaveChangesAsync(It.IsAny<CancellationToken>()))
            .ReturnsAsync(1);
        profiles.Setup(repository => repository.GetFileAssetByIdAsync(asset.Id, It.IsAny<CancellationToken>()))
            .ReturnsAsync(asset);
        profiles.Setup(repository => repository.GetByIdAsync(uploaderId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(new UserProfile { Id = uploaderId, FullName = "Uploader" });

        var service = new DealService(deals.Object, profiles.Object);
        var result = await service.AddFileAsync(dealId, new CreateDealFileRequest(asset.Id), uploaderId);

        Assert.Equal(asset.Id, result.FileId);
        Assert.Equal(FileVisibility.BothParties, result.Visibility);
        Assert.Single(deal.Files);
        Assert.Equal(uploaderId, deal.Files.Single().UploadedById);
        deals.Verify(repository => repository.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Once);

        var counterpartAsset = await service.GetDealFileAssetAsync(dealId, asset.Id, deal.Startup.OwnerId);
        Assert.Equal(asset.Path, counterpartAsset.Path);
    }

    [Theory]
    [InlineData("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", 1024L)]
    [InlineData("application/vnd.openxmlformats-officedocument.wordprocessingml.document", 1024L)]
    [InlineData("application/pdf", 20971521L)]
    public async Task AddFileAsync_RejectsFilesOutsideTheBucketRestrictions(string contentType, long sizeBytes)
    {
        var deals = new Mock<IDealRepository>();
        var profiles = new Mock<IUserProfileRepository>();
        var dealId = Guid.NewGuid();
        var uploaderId = Guid.NewGuid();
        var asset = BuildAsset(uploaderId);
        asset.ContentType = contentType;
        asset.SizeBytes = sizeBytes;
        deals.Setup(repository => repository.GetDealRoomAsync(dealId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(BuildDeal(dealId, Guid.NewGuid(), uploaderId));
        profiles.Setup(repository => repository.GetFileAssetByIdAsync(asset.Id, It.IsAny<CancellationToken>()))
            .ReturnsAsync(asset);
        var service = new DealService(deals.Object, profiles.Object);

        await Assert.ThrowsAsync<UnauthorizedAccessException>(() =>
            service.AddFileAsync(dealId, new CreateDealFileRequest(asset.Id), uploaderId));

        deals.Verify(repository => repository.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task GetDealFileAssetAsync_RejectsUsersOutsideTheDeal()
    {
        var deals = new Mock<IDealRepository>();
        var profiles = new Mock<IUserProfileRepository>();
        var dealId = Guid.NewGuid();
        var outsiderId = Guid.NewGuid();
        var deal = BuildDeal(dealId, Guid.NewGuid(), Guid.NewGuid());
        deals.Setup(repository => repository.GetDealRoomAsync(dealId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(deal);

        var service = new DealService(deals.Object, profiles.Object);

        await Assert.ThrowsAsync<UnauthorizedAccessException>(() =>
            service.GetDealFileAssetAsync(dealId, Guid.NewGuid(), outsiderId));
        profiles.Verify(repository => repository.GetFileAssetByIdAsync(
            It.IsAny<Guid>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task GetDealFileAssetAsync_HidesUploaderOnlyFilesFromTheOtherParty()
    {
        var deals = new Mock<IDealRepository>();
        var profiles = new Mock<IUserProfileRepository>();
        var dealId = Guid.NewGuid();
        var founderId = Guid.NewGuid();
        var investorId = Guid.NewGuid();
        var asset = BuildAsset(founderId);
        var deal = BuildDeal(dealId, founderId, investorId);
        deal.Files.Add(new DealFile
        {
            DealId = dealId,
            FileId = asset.Id,
            File = asset,
            UploadedById = founderId,
            Visibility = FileVisibility.UploaderOnly,
        });
        deals.Setup(repository => repository.GetDealRoomAsync(dealId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(deal);
        var service = new DealService(deals.Object, profiles.Object);

        await Assert.ThrowsAsync<UnauthorizedAccessException>(() =>
            service.GetDealFileAssetAsync(dealId, asset.Id, investorId));
    }

    private static Deal BuildDeal(Guid dealId, Guid founderId, Guid investorId) => new()
    {
        Id = dealId,
        StartupId = Guid.NewGuid(),
        Startup = new Startup { OwnerId = founderId },
        InvestorId = investorId,
    };

    private static FileAsset BuildAsset(Guid ownerId) => new()
    {
        Id = Guid.NewGuid(),
        OwnerId = ownerId,
        Bucket = "vennext-files",
        Path = $"{ownerId}/deals/contract.pdf",
        OriginalName = "contract.pdf",
        ContentType = "application/pdf",
        SizeBytes = 1024,
    };
}
