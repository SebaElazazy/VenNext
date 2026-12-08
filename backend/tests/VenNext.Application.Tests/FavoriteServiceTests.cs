using Moq;
using VenNext.Application.Interfaces.Repositories;
using VenNext.Application.Services;
using VenNext.Domain.Entities;
using VenNext.Domain.Enums;
using Xunit;

namespace VenNext.Application.Tests;

public sealed class FavoriteServiceTests
{
    [Fact]
    public async Task AddFavoriteAsync_CreatesAnInvestorOwnedFavoriteForPublishedStartup()
    {
        var favorites = new Mock<IFavoriteRepository>();
        var startups = new Mock<IStartupRepository>();
        var investorId = Guid.NewGuid();
        var startup = new Startup
        {
            Id = Guid.NewGuid(),
            Name = "Northstar",
            Status = StartupStatus.Published,
        };
        startups.Setup(repository => repository.GetByIdAsync(startup.Id, It.IsAny<CancellationToken>()))
            .ReturnsAsync(startup);
        favorites.Setup(repository => repository.GetAsync(investorId, startup.Id, It.IsAny<CancellationToken>()))
            .ReturnsAsync((Favorite?)null);
        favorites.Setup(repository => repository.AddAsync(It.IsAny<Favorite>(), It.IsAny<CancellationToken>()))
            .Returns(Task.CompletedTask);
        favorites.Setup(repository => repository.SaveChangesAsync(It.IsAny<CancellationToken>()))
            .ReturnsAsync(1);

        var result = await new FavoriteService(favorites.Object, startups.Object)
            .AddFavoriteAsync(investorId, startup.Id);

        Assert.Equal(startup.Id, result.StartupId);
        favorites.Verify(repository => repository.AddAsync(
            It.Is<Favorite>(favorite => favorite.InvestorId == investorId && favorite.StartupId == startup.Id),
            It.IsAny<CancellationToken>()), Times.Once);
        favorites.Verify(repository => repository.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task AddFavoriteAsync_RejectsUnpublishedStartupsWithoutWriting()
    {
        var favorites = new Mock<IFavoriteRepository>();
        var startups = new Mock<IStartupRepository>();
        var startupId = Guid.NewGuid();
        startups.Setup(repository => repository.GetByIdAsync(startupId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(new Startup { Id = startupId, Status = StartupStatus.Draft });

        await Assert.ThrowsAsync<KeyNotFoundException>(() =>
            new FavoriteService(favorites.Object, startups.Object).AddFavoriteAsync(Guid.NewGuid(), startupId));

        favorites.Verify(repository => repository.AddAsync(It.IsAny<Favorite>(), It.IsAny<CancellationToken>()), Times.Never);
        favorites.Verify(repository => repository.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Never);
    }
}
