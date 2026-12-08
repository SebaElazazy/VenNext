using Moq;
using VenNext.Application.DTOs;
using VenNext.Application.Interfaces.Repositories;
using VenNext.Application.Services;
using VenNext.Domain.Entities;
using Xunit;

namespace VenNext.Application.Tests;

public sealed class StartupServiceTests
{
    [Fact]
    public async Task UpdateStartupAsync_ReplacesTeamWithoutDuplicatesOnRepeatedUpdates()
    {
        var repository = new Mock<IStartupRepository>();
        var startupId = Guid.NewGuid();
        var ownerId = Guid.NewGuid();
        var startup = new Startup
        {
            Id = startupId,
            OwnerId = ownerId,
            Owner = new UserProfile { Id = ownerId, FullName = "Founder", Organization = "Company" },
            Name = "Example",
        };
        startup.TeamMembers.Add(new StartupTeamMember { Name = "Old member", Role = "Old role" });
        repository.Setup(item => item.GetByIdAsync(startupId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(startup);
        repository.Setup(item => item.SaveChangesAsync(It.IsAny<CancellationToken>()))
            .ReturnsAsync(1);
        var service = new StartupService(repository.Object, Mock.Of<IUserProfileRepository>());
        var request = new UpdateStartupRequest(
            Name: null,
            CategoryId: null,
            FoundedOn: null,
            City: null,
            CountryId: null,
            Website: null,
            Tagline: null,
            Description: null,
            Stage: null,
            EmployeeCount: null,
            CurrentStatus: null,
            Problem: null,
            Solution: null,
            TargetMarket: null,
            BusinessModel: null,
            UserCount: null,
            GrowthPercent: null,
            Canvas: new CanvasSectionDto("partners", "activities", "resources", "value", "relationships", "segments", "channels", "costs", "revenue"),
            Plan: null,
            Financials: null,
            Terms: null,
            Team: new[] { new StartupTeamMemberInput(null, "New member", "Advisor", "10 years") },
            LogoFileId: null);

        await service.UpdateStartupAsync(startupId, request, ownerId);
        var secondUpdate = await service.UpdateStartupAsync(startupId, request, ownerId);

        Assert.Single(startup.TeamMembers);
        Assert.Equal("New member", startup.TeamMembers.Single().Name);
        Assert.Equal("partners", startup.Canvas.Partners);
        Assert.Single(secondUpdate.Team);
        repository.Verify(item => item.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Exactly(2));
    }
}
