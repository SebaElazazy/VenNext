using Moq;
using VenNext.Application.DTOs;
using VenNext.Application.Interfaces.Repositories;
using VenNext.Application.Interfaces.Services;
using VenNext.Application.Services;
using VenNext.Domain.Entities;
using VenNext.Domain.Enums;
using Xunit;

namespace VenNext.Application.Tests;

public sealed class DashboardServiceTests
{
    [Fact]
    public async Task AdminConsoleAsync_ReturnsPersistedCategoryCountsOffersAndReviewChecks()
    {
        var category = new Category { Id = 3, Name = "Energy" };
        var founder = new UserProfile { Id = Guid.NewGuid(), FullName = "Founder", Role = UserRole.Founder };
        var investor = new UserProfile { Id = Guid.NewGuid(), FullName = "Investor", Role = UserRole.Investor };
        var startup = new Startup
        {
            Id = Guid.NewGuid(),
            Owner = founder,
            Name = "Solstice",
            CategoryId = category.Id,
            Category = category,
            Status = StartupStatus.InReview,
            VerificationChecks =
            [
                new VerificationCheck
                {
                    Type = VerificationType.Identity,
                    Status = VerificationStatus.Verified,
                },
            ],
        };
        var offer = new Offer
        {
            Id = Guid.NewGuid(),
            StartupId = startup.Id,
            Startup = startup,
            Investor = investor,
            Status = OfferStatus.Accepted,
            Versions =
            [
                new OfferVersion { VersionNumber = 1, Amount = 250_000 },
            ],
        };
        var profiles = new Mock<IUserProfileRepository>();
        profiles.Setup(repository => repository.ListAsync(It.IsAny<CancellationToken>()))
            .ReturnsAsync(new List<UserProfile> { founder, investor });
        var startups = new Mock<IStartupRepository>();
        startups.Setup(repository => repository.ListAsync(It.IsAny<CancellationToken>()))
            .ReturnsAsync(new List<Startup> { startup });
        startups.Setup(repository => repository.ListForAdminReviewAsync(It.IsAny<CancellationToken>()))
            .ReturnsAsync(new List<Startup> { startup });
        var offers = new Mock<IOfferRepository>();
        offers.Setup(repository => repository.ListWithDetailsAsync(It.IsAny<CancellationToken>()))
            .ReturnsAsync(new List<Offer> { offer });
        var categories = new Mock<ICategoryRepository>();
        categories.Setup(repository => repository.GetAllAsync(It.IsAny<CancellationToken>()))
            .ReturnsAsync(new List<Category> { category });
        var reports = new Mock<IReportRepository>();
        reports.Setup(repository => repository.GetAllAsync(It.IsAny<CancellationToken>()))
            .ReturnsAsync(new List<Report>());
        var service = new DashboardService(
            categories.Object,
            reports.Object,
            startups.Object,
            offers.Object,
            profiles.Object,
            Mock.Of<IFavoriteService>());

        var result = await service.AdminConsoleAsync();

        Assert.Equal(2, result.Stats.Users);
        Assert.Equal(1, result.Stats.Accepted);
        Assert.Equal(new AdminIndustryDto(3, "Energy", 1, 1), Assert.Single(result.Industries));
        Assert.Equal(offer.Id, Assert.Single(result.OfferMonitoring).Id);
        Assert.Equal("Solstice · Investor", result.OfferMonitoring.Single().Pair);
        Assert.Equal(250_000, result.OfferMonitoring.Single().Amount);
        Assert.Equal(VerificationStatus.Verified, Assert.Single(Assert.Single(result.Queue).Checks).Status);
    }
}
