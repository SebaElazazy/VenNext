using VenNext.Domain.Enums;

namespace VenNext.Application.DTOs;

public sealed record OfferDto(
    Guid Id,
    string Code,
    Guid StartupId,
    string StartupName,
    Guid InvestorId,
    string InvestorName,
    Guid? DealId,
    string? DealCode,
    OfferStatus Status,
    string? AwaitingParty,
    int CurrentVersion,
    DateOnly? ExpiresOn,
    uint RowVersion,
    ICollection<OfferVersionDto> Versions);

public sealed record OfferVersionDto(
    int VersionNumber,
    Party ProposedBy,
    string? ProposedByName,
    decimal Amount,
    string PartnershipType,
    decimal? Percentage,
    int? DurationMonths,
    ICollection<string> Conditions,
    int ValueAdded,
    string Message,
    DateTime CreatedAt);

public sealed record OfferSummaryDto(
    Guid Id,
    string Code,
    Guid StartupId,
    string StartupName,
    OfferStatus Status,
    DateTime CreatedAt,
    string? InvestorName = null,
    decimal? CurrentAmount = null,
    string? PartnershipType = null,
    decimal? Percentage = null,
    int? ValueAdded = null,
    DateOnly? ExpiresOn = null,
    Guid? DealId = null,
    int VersionNumber = 0,
    string? AwaitingParty = null);

public sealed record CreateOfferRequest(
    Guid StartupId,
    decimal Amount,
    string PartnershipType,
    decimal? Percentage,
    int? DurationMonths,
    ICollection<string>? Conditions,
    int ValueAdded,
    string Message,
    DateOnly? ExpiresOn);

public sealed record RespondOfferRequest(
    OfferStatus Status,
    string? Message,
    decimal? Amount,
    string? PartnershipType,
    decimal? Percentage,
    int? DurationMonths,
    ICollection<string>? Conditions,
    int? ValueAdded);
