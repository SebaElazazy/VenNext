using Moq;
using VenNext.Application.DTOs;
using VenNext.Application.Interfaces.Repositories;
using VenNext.Application.Services;
using VenNext.Domain.Entities;
using VenNext.Domain.Enums;
using Xunit;

namespace VenNext.Application.Tests;

public sealed class OfferServiceTests
{
    [Fact]
    public async Task RespondAsync_RejectsUsersWhoAreNotOfferParties()
    {
        var (service, offers, profiles, deals) = CreateService();
        var founderId = Guid.NewGuid();
        var investorId = Guid.NewGuid();
        var outsiderId = Guid.NewGuid();
        var offer = BuildOffer(founderId, investorId);

        offers.Setup(repository => repository.GetWithVersionsAsync(offer.Id, It.IsAny<CancellationToken>()))
            .ReturnsAsync(offer);
        profiles.Setup(repository => repository.GetByIdAsync(outsiderId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(new UserProfile { Id = outsiderId, FullName = "Outside user" });

        await Assert.ThrowsAsync<UnauthorizedAccessException>(() =>
            service.RespondAsync(offer.Id, new RespondOfferRequest(
                OfferStatus.Accepted, null, null, null, null, null, null, null), outsiderId));

        offers.Verify(repository => repository.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Never);
        deals.Verify(repository => repository.GetOrCreateAsync(
            It.IsAny<Guid>(), It.IsAny<Guid>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task RespondAsync_RejectingOfferDoesNotCreateDealRoom()
    {
        var (service, offers, profiles, deals) = CreateService();
        var founderId = Guid.NewGuid();
        var investorId = Guid.NewGuid();
        var offer = BuildOffer(founderId, investorId);
        profiles.Setup(repository => repository.GetByIdAsync(founderId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(offer.Startup.Owner);
        offers.Setup(repository => repository.GetWithVersionsAsync(offer.Id, It.IsAny<CancellationToken>()))
            .ReturnsAsync(offer);
        offers.Setup(repository => repository.SaveChangesAsync(It.IsAny<CancellationToken>()))
            .ReturnsAsync(1);

        var result = await service.RespondAsync(offer.Id, new RespondOfferRequest(
            OfferStatus.Rejected, null, null, null, null, null, null, null), founderId);

        Assert.Equal(OfferStatus.Rejected, result.Status);
        Assert.Null(result.DealId);
        Assert.Null(offer.AwaitingParty);
        deals.Verify(repository => repository.GetOrCreateAsync(
            It.IsAny<Guid>(), It.IsAny<Guid>(), It.IsAny<CancellationToken>()), Times.Never);
        offers.Verify(repository => repository.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task CreateOfferAsync_RejectsUnsupportedPartnershipType()
    {
        var (service, offers, profiles, _) = CreateService();
        var startupId = Guid.NewGuid();
        var investorId = Guid.NewGuid();
        var startup = new Startup { Id = startupId, Name = "Example", Status = StartupStatus.Published };
        profiles.Setup(repository => repository.GetByIdAsync(investorId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(new UserProfile { Id = investorId, FullName = "Investor" });
        var startups = new Mock<IStartupRepository>();
        startups.Setup(repository => repository.GetByIdAsync(startupId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(startup);
        var subject = new OfferService(offers.Object, startups.Object, profiles.Object, Mock.Of<IDealRepository>());

        await Assert.ThrowsAsync<InvalidOperationException>(() =>
            subject.CreateOfferAsync(new CreateOfferRequest(
                startupId, 100000, "UnsupportedType", null, null, null, 0, "Terms", null), investorId));

        offers.Verify(repository => repository.AddAsync(It.IsAny<Offer>(), It.IsAny<CancellationToken>()), Times.Never);
        offers.Verify(repository => repository.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Never);
    }

    private static (OfferService Service, Mock<IOfferRepository> Offers, Mock<IUserProfileRepository> Profiles, Mock<IDealRepository> Deals)
        CreateService()
    {
        var offers = new Mock<IOfferRepository>();
        var profiles = new Mock<IUserProfileRepository>();
        var startups = new Mock<IStartupRepository>();
        var deals = new Mock<IDealRepository>();
        return (new OfferService(offers.Object, startups.Object, profiles.Object, deals.Object), offers, profiles, deals);
    }

    private static Offer BuildOffer(Guid founderId, Guid investorId)
    {
        var founder = new UserProfile { Id = founderId, FullName = "Founder" };
        var investor = new UserProfile { Id = investorId, FullName = "Investor" };
        var startup = new Startup { Id = Guid.NewGuid(), OwnerId = founderId, Owner = founder, Name = "Example" };
        return new Offer
        {
            Id = Guid.NewGuid(),
            StartupId = startup.Id,
            Startup = startup,
            InvestorId = investorId,
            Investor = investor,
            AwaitingParty = Party.Founder,
            Versions = new List<OfferVersion>
            {
                new()
                {
                    VersionNumber = 1,
                    ProposedBy = Party.Investor,
                    Amount = 100000,
                    PartnershipType = PartnershipType.Equity,
                    ValueAdded = ValueAdded.None,
                    Message = "Offer terms",
                },
            },
        };
    }
}
