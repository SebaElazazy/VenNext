using VenNext.Domain.Enums;

namespace VenNext.Application.DTOs;

public sealed record FounderDashboardDto(
    StartupDto? Startup,
    int ProfileViews,
    ICollection<int> ProfileViewsByDay,
    int OffersPending,
    int OffersInNegotiation,
    ICollection<OfferSummaryDto> RecentOffers,
    ICollection<ReadinessRowDto> Readiness,
    ICollection<VerificationCheckDto> Checks);

public sealed record ReadinessRowDto(string Step, int Percent);

public sealed record InvestorDashboardDto(
    string? Thesis,
    ICollection<StartupListItem>? Matches,
    ICollection<OfferSummaryDto> SentOffers,
    ICollection<FavoriteStartupDto> Favorites,
    ICollection<StartupListItem>? History,
    decimal? Committed);

public sealed record FavoriteStartupDto(
    Guid StartupId,
    string Name,
    string? CategoryName,
    string? CountryName,
    string? Stage);

public sealed record AdminStatsDto(int Users, int Startups, int Investors, int Offers, int Accepted);
