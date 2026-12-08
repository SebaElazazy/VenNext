using VenNext.Domain.Enums;

namespace VenNext.Application.DTOs;

public sealed record UserProfileDto(
    Guid Id,
    string Email,
    string FullName,
    string Organization,
    int? CountryId,
    string? CountryName,
    string TimeZone,
    UserRole Role,
    bool IsSuspended,
    NotificationPreferencesDto Notifications,
    Guid? InvestorProfileId);

public sealed record CreateUserProfileRequest(
    string FullName,
    string Organization,
    int? CountryId,
    string Role);

public sealed record NotificationPreferencesDto(
    bool Offers,
    bool Updates,
    bool Meetings,
    bool Messages,
    bool Digest);

public sealed record UpdateUserProfileRequest(
    string? FullName,
    string? Organization,
    int? CountryId,
    string? TimeZone,
    NotificationPreferencesDto? Notifications);

public sealed record InvestorProfileDto(
    Guid Id,
    Guid UserId,
    Guid? PhotoFileId,
    string Background,
    string? Experience,
    decimal MinTicket,
    decimal MaxTicket,
    int Stages,
    int Partnerships,
    ICollection<InvestorIndustryDto> Industries,
    ICollection<InvestorGeographyDto> Geographies,
    ICollection<PastInvestmentDto> Investments,
    int ValueAdded,
    string ValueNote);

public sealed record InvestorIndustryDto(
    int CategoryId,
    string CategoryName,
    IndustryLinkKind Kind);

public sealed record InvestorGeographyDto(int CountryId, string CountryName);

public sealed record PastInvestmentDto(Guid Id, string Company, int Year, string Amount);

public sealed record PastInvestmentInput(string Company, int Year, string Amount);

public sealed record UpsertInvestorProfileRequest(
    string Background,
    string? Experience,
    decimal MinTicket,
    decimal MaxTicket,
    ICollection<int>? IndustryIds,
    ICollection<int>? ExpertiseIndustryIds,
    ICollection<int>? Stages,
    ICollection<int>? Partnerships,
    ICollection<int>? CountryIds,
    ICollection<PastInvestmentInput>? Investments,
    int? ValueAdded,
    string? ValueNote);

public sealed record FileAssetDto(
    Guid Id,
    Guid OwnerId,
    string Bucket,
    string Path,
    string OriginalName,
    string ContentType,
    long SizeBytes);

public sealed record SignedFileUrlDto(string Url);

public sealed record RegisterFileAssetRequest(
    string Path,
    string OriginalName,
    string ContentType,
    long SizeBytes);

public sealed record UpdateInvestorPhotoRequest(Guid FileId);
