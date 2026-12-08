
using VenNext.Domain.Enums;

namespace VenNext.Application.DTOs;

/// <summary>Full startup profile, including the wizard sections (steps 4-7).</summary>
public sealed record StartupDto(
    Guid Id,
    string Code,
    Guid OwnerId,
    string OwnerName,
    string OwnerOrganization,
    StartupStatus Status,
    string? ReviewNote,
    DateTime? SubmittedAt,
    DateTime? PublishedAt,
    string Name,
    int? CategoryId,
    string? CategoryName,
    DateOnly? FoundedOn,
    string City,
    int? CountryId,
    string? CountryName,
    string Website,
    string Tagline,
    string Description,
    string? Stage,
    int? EmployeeCount,
    string? CurrentStatus,
    Guid? LogoFileId,
    string? Problem,
    string? Solution,
    string? TargetMarket,
    string? BusinessModel,
    long? UserCount,
    decimal? GrowthPercent,
    CanvasSectionDto Canvas,
    PlanSectionDto Plan,
    FinancialSectionDto Financials,
    TermsSectionDto Terms,
    ICollection<StartupTeamMemberDto> Team,
    ICollection<StartupDocumentDto> Documents,
    uint RowVersion);

public sealed record StartupTeamMemberDto(
    Guid Id,
    string Name,
    string Role,
    string Experience,
    int SortOrder);

public sealed record StartupDocumentDto(
    Guid Id,
    Guid FileId,
    string Name,
    string ContentType,
    long SizeBytes,
    DocumentPurpose Purpose,
    DocumentAccess Access);

public sealed record CanvasSectionDto(
    string Partners,
    string Activities,
    string Resources,
    string ValueProposition,
    string Relationships,
    string Segments,
    string Channels,
    string Costs,
    string Revenue);

public sealed record PlanSectionDto(
    string Summary,
    string Market,
    string Customers,
    string Competitors,
    string Marketing,
    string Operations,
    string Growth);

public sealed record FinancialSectionDto(
    decimal? RevenueToDate,
    decimal? MonthlyRevenue,
    decimal? AnnualRevenue,
    decimal? MonthlyExpenses,
    decimal? MonthlyNet,
    decimal? ExpectedRevenue,
    decimal? ExpectedExpenses,
    decimal? ExpectedGrowthPercent,
    decimal? ExpectedProfit);

public sealed record TermsSectionDto(
    decimal? RequiredAmount,
    decimal? MinTicket,
    decimal? MaxTicket,
    string Purpose,
    string? PreferredInvestorType,
    int? PreferredExpertise,
    string? Partnership,
    decimal? EquityPercent,
    int? DurationMonths,
    string TermsNote,
    decimal? LastRoundValuation,
    decimal? ReturnCapMultiple);

/// <summary>Investment information displayed in startup listing cards.</summary>
public sealed record StartupListTermsDto(
    decimal? RequiredAmount,
    decimal? MinTicket,
    string? Partnership);

/// <summary>Financial information displayed in startup listing cards.</summary>
public sealed record StartupListFinancialsDto(
    decimal? MonthlyRevenue);

/// <summary>Lightweight startup row used in lists and dashboards.</summary>
public sealed record StartupListItem(
    Guid Id,
    string Code,
    string Name,
    string? Tagline,
    string? Category,
    string? Stage,
    string? City,
    string? Country,
    StartupStatus Status,
    DateOnly? FoundedOn,
    DateTime? PublishedAt,
    int? EmployeeCount,
    StartupListTermsDto Terms,
    StartupListFinancialsDto Financials);

public sealed record CreateStartupRequest(
    string Name,
    int? CategoryId,
    DateOnly? FoundedOn,
    string City,
    int? CountryId,
    string Website,
    string Tagline,
    string Description,
    string? Stage,
    int? EmployeeCount,
    string? CurrentStatus,
    string Problem,
    string Solution,
    string TargetMarket,
    string BusinessModel,
    long? UserCount,
    decimal? GrowthPercent,
    CanvasSectionDto? Canvas = null,
    PlanSectionDto? Plan = null,
    FinancialSectionDto? Financials = null,
    TermsSectionDto? Terms = null,
    ICollection<StartupTeamMemberInput>? Team = null,
    Guid? LogoFileId = null,
    Guid? DeckFileId = null);

public sealed record UpdateStartupRequest(
    string? Name,
    int? CategoryId,
    DateOnly? FoundedOn,
    string? City,
    int? CountryId,
    string? Website,
    string? Tagline,
    string? Description,
    string? Stage,
    int? EmployeeCount,
    string? CurrentStatus,
    string? Problem,
    string? Solution,
    string? TargetMarket,
    string? BusinessModel,
    long? UserCount,
    decimal? GrowthPercent,
    CanvasSectionDto? Canvas,
    PlanSectionDto? Plan,
    FinancialSectionDto? Financials,
    TermsSectionDto? Terms,
    ICollection<StartupTeamMemberInput>? Team,
    Guid? LogoFileId,
    Guid? DeckFileId = null);

public sealed record StartupTeamMemberInput(
    Guid? Id,
    string Name,
    string Role,
    string Experience);
