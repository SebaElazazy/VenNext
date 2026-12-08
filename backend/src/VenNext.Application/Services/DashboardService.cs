using VenNext.Application.DTOs;
using VenNext.Application.Interfaces.Repositories;
using VenNext.Application.Interfaces.Services;
using VenNext.Domain.Entities;
using VenNext.Domain.Enums;

namespace VenNext.Application.Services;

public class DashboardService(
    ICategoryRepository categoryRepository,
    IReportRepository reportRepository,
    IStartupRepository startupRepository,
    IOfferRepository offerRepository,
    IUserProfileRepository userProfileRepository,
    IFavoriteService favoriteService) : IDashboardService
{
    public async Task<FounderDashboardDto> FounderDashboardAsync(Guid userId, CancellationToken ct = default)
    {
        var startups = await startupRepository.ListOwnedByAsync(userId, ct);
        var startup = startups.FirstOrDefault();

        var offers = startup is not null
            ? await offerRepository.ByStartupAsync(startup.Id, ct)
            : new List<Domain.Entities.Offer>();

        var pending = offers.Count(o => o.Status == OfferStatus.Pending);
        var negotiating = offers.Count(o => o.Status == OfferStatus.UnderNegotiation);
        var recent = offers.OrderByDescending(o => o.CreatedAt).Take(5).Select(MapOfferSummary).ToList();

        var readiness = new List<ReadinessRowDto>
        {
            new("Company information", startup is null ? 0 : Percent(
                !string.IsNullOrWhiteSpace(startup.Name),
                startup.CategoryId is not null,
                startup.FoundedOn is not null,
                !string.IsNullOrWhiteSpace(startup.City),
                startup.CountryId is not null,
                !string.IsNullOrWhiteSpace(startup.Description),
                startup.Stage is not null,
                startup.EmployeeCount is not null,
                startup.CurrentStatus is not null)),
            new("Problem and solution", startup is null ? 0 : Percent(
                !string.IsNullOrWhiteSpace(startup.Problem),
                !string.IsNullOrWhiteSpace(startup.Solution),
                !string.IsNullOrWhiteSpace(startup.TargetMarket),
                !string.IsNullOrWhiteSpace(startup.BusinessModel))),
            new("Team", startup is null ? 0 : Percent(startup.TeamMembers.Any())),
            new("Canvas", startup is null ? 0 : Percent(
                !string.IsNullOrWhiteSpace(startup.Canvas.Partners),
                !string.IsNullOrWhiteSpace(startup.Canvas.Activities),
                !string.IsNullOrWhiteSpace(startup.Canvas.Resources),
                !string.IsNullOrWhiteSpace(startup.Canvas.ValueProposition),
                !string.IsNullOrWhiteSpace(startup.Canvas.Relationships),
                !string.IsNullOrWhiteSpace(startup.Canvas.Segments),
                !string.IsNullOrWhiteSpace(startup.Canvas.Channels),
                !string.IsNullOrWhiteSpace(startup.Canvas.Costs),
                !string.IsNullOrWhiteSpace(startup.Canvas.Revenue))),
            new("Plan", startup is null ? 0 : Percent(
                !string.IsNullOrWhiteSpace(startup.Plan.Summary),
                !string.IsNullOrWhiteSpace(startup.Plan.Market),
                !string.IsNullOrWhiteSpace(startup.Plan.Customers),
                !string.IsNullOrWhiteSpace(startup.Plan.Competitors),
                !string.IsNullOrWhiteSpace(startup.Plan.Marketing),
                !string.IsNullOrWhiteSpace(startup.Plan.Operations),
                !string.IsNullOrWhiteSpace(startup.Plan.Growth))),
            new("Financials", startup is null ? 0 : Percent(
                startup.Financials.RevenueToDate is not null,
                startup.Financials.MonthlyRevenue is not null,
                startup.Financials.AnnualRevenue is not null,
                startup.Financials.MonthlyExpenses is not null,
                startup.Financials.MonthlyNet is not null,
                startup.Financials.ExpectedRevenue is not null,
                startup.Financials.ExpectedExpenses is not null,
                startup.Financials.ExpectedGrowthPercent is not null,
                startup.Financials.ExpectedProfit is not null)),
            new("Terms", startup is null ? 0 : Percent(
                startup.Terms.RequiredAmount is not null,
                startup.Terms.MinTicket is not null,
                startup.Terms.MaxTicket is not null,
                !string.IsNullOrWhiteSpace(startup.Terms.Purpose),
                startup.Terms.Partnership is not null)),
        };
        var checks = startup?.VerificationChecks
            .OrderBy(check => check.Type)
            .Select(check => new VerificationCheckDto(check.Type, check.Status, check.ReviewerNote))
            .ToList() ?? new List<VerificationCheckDto>();
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var from = today.AddDays(-29);
        var viewRows = startup is null
            ? new List<StartupView>()
            : (await startupRepository.GetInvestorViewsForStartupAsync(startup.Id, from, today, ct)).ToList();
        var viewsByDay = viewRows
            .GroupBy(view => view.ViewedOn)
            .ToDictionary(group => group.Key, group => group.Count());
        var dailyViews = Enumerable.Range(0, 30)
            .Select(offset => viewsByDay.GetValueOrDefault(from.AddDays(offset)))
            .ToList();

        return new FounderDashboardDto(
            startup is not null ? MapStartupDto(startup) : null,
            dailyViews.Sum(),
            dailyViews,
            pending,
            negotiating,
            recent,
            readiness,
            checks);
    }

    public async Task<InvestorDashboardDto> InvestorDashboardAsync(Guid userId, CancellationToken ct = default)
    {
        var offers = await offerRepository.ByInvestorAsync(userId, ct);
        var sent = offers.Select(MapOfferSummary).ToList();

        return new InvestorDashboardDto(
            null,
            null,
            sent,
            await favoriteService.GetFavoritesAsync(userId, ct),
            null,
            null);
    }

    public async Task<AdminDashboardDto> AdminConsoleAsync(CancellationToken ct = default)
    {
        var allProfiles = await userProfileRepository.ListAsync(ct);
        var allStartups = await startupRepository.ListAsync(ct);
        var allOffers = await offerRepository.ListWithDetailsAsync(ct);

        var stats = new AdminStatsDto(
            allProfiles.Count,
            allStartups.Count,
            allProfiles.Count(p => p.Role == UserRole.Investor),
            allOffers.Count,
            allOffers.Count(o => o.Status == OfferStatus.Accepted));

        var offersByCategory = allOffers
            .Join(allStartups, offer => offer.StartupId, startup => startup.Id,
                (offer, startup) => new { offer, startup.CategoryId })
            .Where(item => item.CategoryId.HasValue)
            .GroupBy(item => item.CategoryId!.Value)
            .ToDictionary(group => group.Key, group => group.Count());
        var industries = (await categoryRepository.GetAllAsync(ct))
            .Select(category => new AdminIndustryDto(
                category.Id,
                category.Name,
                allStartups.Count(startup => startup.CategoryId == category.Id),
                offersByCategory.GetValueOrDefault(category.Id)))
            .ToList();

        var queueStartups = await startupRepository.ListForAdminReviewAsync(ct);
        var queue = queueStartups.Select(s => new AdminQueueItemDto(
            s.Id, s.Code, s.Name, s.Owner.FullName, s.Category?.Name, s.Country?.Name,
            s.Status, s.SubmittedAt,
            s.VerificationChecks
                .OrderBy(check => check.Type)
                .Select(check => new VerificationCheckDto(check.Type, check.Status, check.ReviewerNote))
                .ToList())).ToList();

        var offerMonitoring = allOffers
            .OrderByDescending(offer => offer.CreatedAt)
            .Select(offer => new AdminOfferMonitoringDto(
                offer.Id,
                $"{offer.Startup.Name} · {offer.Investor.FullName}",
                offer.Versions.OrderByDescending(version => version.VersionNumber).FirstOrDefault()?.Amount,
                offer.Status))
            .ToList();

        var reports = (await reportRepository.GetAllAsync(ct))
            .Select(r => new ReportDto(
                r.Id, r.ReporterId, string.Empty, r.TargetType, r.TargetId,
                r.Reason, r.Status, r.ResolutionNote, r.CreatedAt))
            .ToList();

        return new AdminDashboardDto(stats, industries, queue, offerMonitoring, reports);
    }

    private static StartupDto MapStartupDto(Domain.Entities.Startup s)
    {
        return new StartupDto(
            s.Id, s.Code, s.OwnerId, s.Owner.FullName, s.Owner.Organization,
            s.Status, s.ReviewNote, s.SubmittedAt, s.PublishedAt,
            s.Name, s.CategoryId, s.Category?.Name, s.FoundedOn, s.City, s.CountryId, s.Country?.Name,
            s.Website, s.Tagline, s.Description, s.Stage?.ToString(), s.EmployeeCount,
            s.CurrentStatus?.ToString(), s.LogoFileId, s.Problem, s.Solution, s.TargetMarket,
            s.BusinessModel, s.UserCount, s.GrowthPercent,
            new CanvasSectionDto(s.Canvas.Partners, s.Canvas.Activities, s.Canvas.Resources, s.Canvas.ValueProposition,
                s.Canvas.Relationships, s.Canvas.Segments, s.Canvas.Channels, s.Canvas.Costs, s.Canvas.Revenue),
            new PlanSectionDto(s.Plan.Summary, s.Plan.Market, s.Plan.Customers, s.Plan.Competitors,
                s.Plan.Marketing, s.Plan.Operations, s.Plan.Growth),
            new FinancialSectionDto(s.Financials.RevenueToDate, s.Financials.MonthlyRevenue, s.Financials.AnnualRevenue,
                s.Financials.MonthlyExpenses, s.Financials.MonthlyNet, s.Financials.ExpectedRevenue,
                s.Financials.ExpectedExpenses, s.Financials.ExpectedGrowthPercent, s.Financials.ExpectedProfit),
            new TermsSectionDto(s.Terms.RequiredAmount, s.Terms.MinTicket, s.Terms.MaxTicket, s.Terms.Purpose,
                s.Terms.PreferredInvestorType?.ToString(), (int?)s.Terms.PreferredExpertise,
                s.Terms.Partnership?.ToString(), s.Terms.EquityPercent, s.Terms.DurationMonths,
                s.Terms.TermsNote, s.Terms.LastRoundValuation, s.Terms.ReturnCapMultiple),
            s.TeamMembers
                .OrderBy(t => t.SortOrder)
                .Select(t => new StartupTeamMemberDto(t.Id, t.Name, t.Role, t.Experience, t.SortOrder))
                .ToList(),
            s.Documents
                .Select(d => new StartupDocumentDto(
                    d.Id, d.FileId, d.File.OriginalName, d.File.ContentType, d.File.SizeBytes,
                    d.Purpose, d.Access))
                .ToList(),
            s.RowVersion);
    }

    private static OfferSummaryDto MapOfferSummary(Domain.Entities.Offer offer)
    {
        var current = offer.Versions.OrderByDescending(version => version.VersionNumber).FirstOrDefault();
        return new OfferSummaryDto(
            offer.Id,
            offer.Code,
            offer.StartupId,
            offer.Startup.Name,
            offer.Status,
            offer.CreatedAt,
            offer.Investor?.FullName,
            current?.Amount,
            current?.PartnershipType.ToString(),
            current?.Percentage,
            current is null ? null : (int)current.ValueAdded,
            offer.ExpiresOn,
            offer.DealId,
            current?.VersionNumber ?? 0,
            offer.AwaitingParty?.ToString());
    }

    private static int Percent(params bool[] completed) =>
        completed.Length == 0 ? 0 : (int)Math.Round(completed.Count(value => value) * 100d / completed.Length);
}
