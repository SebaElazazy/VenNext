using VenNext.Domain.Enums;

namespace VenNext.Application.DTOs;

public sealed record ReviewStartupRequest(StartupStatus Status, string? ReviewNote);

public sealed record AdminQueueItemDto(
    Guid Id,
    string Code,
    string Name,
    string OwnerName,
    string? CategoryName,
    string? CountryName,
    StartupStatus Status,
    DateTime? SubmittedAt,
    ICollection<VerificationCheckDto> Checks);

public sealed record AdminIndustryDto(int Id, string Name, int StartupCount, int OfferCount);

public sealed record AdminOfferMonitoringDto(Guid Id, string Pair, decimal? Amount, OfferStatus Status);

public sealed record AdminDashboardDto(
    AdminStatsDto Stats,
    ICollection<AdminIndustryDto> Industries,
    ICollection<AdminQueueItemDto> Queue,
    ICollection<AdminOfferMonitoringDto> OfferMonitoring,
    ICollection<ReportDto> Reports);

public sealed record VerificationCheckDto(VerificationType Type, VerificationStatus Status, string? ReviewerNote);

public sealed record ReportDto(
    Guid Id,
    Guid ReporterId,
    string ReporterName,
    ReportTargetType TargetType,
    Guid? TargetId,
    string Reason,
    ReportStatus Status,
    string? ResolutionNote,
    DateTime CreatedAt);

public sealed record ResolveReportRequest(ReportStatus Status, string? ResolutionNote);

public sealed record CategoryUpsertRequest(string Name);
