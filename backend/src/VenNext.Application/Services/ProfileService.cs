using VenNext.Application.DTOs;
using VenNext.Application.Common;
using VenNext.Application.Interfaces.Repositories;
using VenNext.Application.Interfaces.Services;
using VenNext.Domain.Entities;
using VenNext.Domain.Enums;

namespace VenNext.Application.Services;

public class ProfileService(
    IUserProfileRepository userProfileRepository) : IProfileService
{
    public async Task<UserProfileDto> CreateProfileAsync(
        Guid userId,
        string email,
        CreateUserProfileRequest request,
        CancellationToken ct = default)
    {
        if (userId == Guid.Empty)
            throw new ArgumentException("Invalid authenticated user ID.");

        if (string.IsNullOrWhiteSpace(email))
            throw new ArgumentException("Authenticated email is missing.");

        if (string.IsNullOrWhiteSpace(request.FullName) ||
            string.IsNullOrWhiteSpace(request.Organization))
            throw new ArgumentException("Full name and organization are required.");

        if (!Enum.TryParse<UserRole>(request.Role, true, out var role) ||
            (role != UserRole.Founder && role != UserRole.Investor))
            throw new ArgumentException("Only Founder and Investor roles are allowed.");

        // Safe retry: do not create a duplicate profile for the same Supabase user.
        var existing = await userProfileRepository.GetWithInvestorProfileAsync(userId, ct);
        if (existing is not null)
        {
            if (existing.Role == UserRole.Investor && existing.InvestorProfile is null)
            {
                existing.InvestorProfile = new InvestorProfile
                {
                    UserId = userId,
                    Background = string.Empty,
                };
                await userProfileRepository.SaveChangesAsync(ct);
                existing = await userProfileRepository.GetWithInvestorProfileAsync(userId, ct)
                    ?? throw new InvalidOperationException("Investor profile creation could not be confirmed.");
            }

            return MapToDto(existing);
        }

        if (await userProfileRepository.EmailExistsAsync(email, userId, ct))
            throw new InvalidOperationException("This email is already registered.");

        var profile = new UserProfile
        {
            Id = userId,
            Email = email.Trim(),
            FullName = request.FullName.Trim(),
            Organization = request.Organization.Trim(),
            CountryId = request.CountryId,
            TimeZone = "UTC",
            Role = role,
            InvestorProfile = role == UserRole.Investor
                ? new InvestorProfile { UserId = userId, Background = string.Empty }
                : null
        };

        await userProfileRepository.AddAsync(profile, ct);
        await userProfileRepository.SaveChangesAsync(ct);

        var created = await userProfileRepository.GetWithInvestorProfileAsync(userId, ct)
            ?? throw new InvalidOperationException("Profile creation could not be confirmed.");

        return MapToDto(created);
    }

    public async Task<UserProfileDto?> GetProfileAsync(Guid userId, CancellationToken ct = default)
    {
        var profile = await userProfileRepository.GetWithInvestorProfileAsync(userId, ct);
        if (profile is null)
            return null;

        return MapToDto(profile);
    }

    public async Task<UserProfileDto> UpdateProfileAsync(Guid userId, UpdateUserProfileRequest request, CancellationToken ct = default)
    {
        var profile = await userProfileRepository.GetByIdAsync(userId, ct)
            ?? throw new KeyNotFoundException("Profile not found.");

        if (request.FullName is not null) profile.FullName = request.FullName;
        if (request.Organization is not null) profile.Organization = request.Organization;
        if (request.CountryId is not null) profile.CountryId = request.CountryId;
        if (request.TimeZone is not null) profile.TimeZone = request.TimeZone;
        if (request.Notifications is not null)
        {
            profile.Notifications.Offers = request.Notifications.Offers;
            profile.Notifications.Updates = request.Notifications.Updates;
            profile.Notifications.Meetings = request.Notifications.Meetings;
            profile.Notifications.Messages = request.Notifications.Messages;
            profile.Notifications.Digest = request.Notifications.Digest;
        }

        await userProfileRepository.SaveChangesAsync(ct);
        return MapToDto(profile);
    }

    public async Task<InvestorProfileDto?> GetInvestorProfileAsync(Guid userId, CancellationToken ct = default)
    {
        var profile = await userProfileRepository.GetWithInvestorProfileAsync(userId, ct);
        if (profile is null || profile.InvestorProfile is null)
            return null;

        return MapInvestorToDto(profile.InvestorProfile);
    }

    public async Task<InvestorProfileDto> UpsertInvestorProfileAsync(Guid userId, UpsertInvestorProfileRequest request, CancellationToken ct = default)
    {
        var profile = await userProfileRepository.GetWithInvestorProfileAsync(userId, ct)
            ?? throw new KeyNotFoundException("Profile not found.");

        InvestorProfile investorProfile;
        if (profile.InvestorProfile is null)
        {
            investorProfile = new InvestorProfile
            {
                UserId = userId,
                Background = request.Background,
                Experience = ParseExperience(request.Experience),
                MinTicket = request.MinTicket,
                MaxTicket = request.MaxTicket,
                ValueAdded = request.ValueAdded is not null ? (ValueAdded)request.ValueAdded.Value : ValueAdded.None,
                Stages = request.Stages is not null
                    ? request.Stages.Aggregate(Stage.None, (flags, stage) => flags | (Stage)stage)
                    : Stage.None,
                Partnerships = request.Partnerships is not null
                    ? request.Partnerships.Aggregate(PartnershipType.None, (flags, partnership) => flags | (PartnershipType)partnership)
                    : PartnershipType.None,
                ValueNote = request.ValueNote ?? string.Empty,
            };
            profile.InvestorProfile = investorProfile;
        }
        else
        {
            investorProfile = profile.InvestorProfile;
            investorProfile.Background = request.Background;
            investorProfile.Experience = ParseExperience(request.Experience);
            investorProfile.MinTicket = request.MinTicket;
            investorProfile.MaxTicket = request.MaxTicket;
            investorProfile.ValueAdded = request.ValueAdded is not null ? (ValueAdded)request.ValueAdded.Value : investorProfile.ValueAdded;
            investorProfile.ValueNote = request.ValueNote ?? investorProfile.ValueNote;
            if (request.Stages is not null)
                investorProfile.Stages = request.Stages.Aggregate(Stage.None, (flags, stage) => flags | (Stage)stage);
            if (request.Partnerships is not null)
                investorProfile.Partnerships = request.Partnerships.Aggregate(PartnershipType.None, (flags, partnership) => flags | (PartnershipType)partnership);
        }

        if (request.IndustryIds is not null)
        {
            foreach (var existing in investorProfile.Industries
                .Where(industry => industry.Kind == IndustryLinkKind.Preferred)
                .ToList())
                investorProfile.Industries.Remove(existing);

            foreach (var catId in request.IndustryIds)
            {
                investorProfile.Industries.Add(new InvestorIndustry
                {
                    CategoryId = catId,
                    Kind = IndustryLinkKind.Preferred,
                });
            }
        }

        if (request.ExpertiseIndustryIds is not null)
        {
            foreach (var existing in investorProfile.Industries
                .Where(industry => industry.Kind == IndustryLinkKind.Expertise)
                .ToList())
                investorProfile.Industries.Remove(existing);

            foreach (var catId in request.ExpertiseIndustryIds)
            {
                investorProfile.Industries.Add(new InvestorIndustry
                {
                    CategoryId = catId,
                    Kind = IndustryLinkKind.Expertise,
                });
            }
        }

        // Replace geographies
        if (request.CountryIds is not null)
        {
            investorProfile.Geographies.Clear();
            foreach (var countryId in request.CountryIds)
            {
                investorProfile.Geographies.Add(new InvestorGeography
                {
                    CountryId = countryId,
                });
            }
        }

        // Replace investments
        if (request.Investments is not null)
        {
            investorProfile.Investments.Clear();
            foreach (var inv in request.Investments)
            {
                investorProfile.Investments.Add(new PastInvestment
                {
                    Company = inv.Company,
                    Year = inv.Year,
                    Amount = inv.Amount,
                });
            }
        }

        await userProfileRepository.SaveChangesAsync(ct);

        var updated = await userProfileRepository.GetWithInvestorProfileAsync(userId, ct)
            ?? throw new InvalidOperationException("Failed to reload investor profile.");

        return MapInvestorToDto(updated.InvestorProfile!);
    }

    public async Task<InvestorProfileDto> UpdateInvestorPhotoAsync(Guid userId, Guid fileId, CancellationToken ct = default)
    {
        var profile = await userProfileRepository.GetWithInvestorProfileAsync(userId, ct)
            ?? throw new KeyNotFoundException("Profile not found.");
        var asset = await userProfileRepository.GetFileAssetByIdAsync(fileId, ct)
            ?? throw new KeyNotFoundException("File not found.");

        ValidateOwnedFile(asset, userId, "profiles", "image/");

        var investorProfile = profile.InvestorProfile ?? new InvestorProfile
        {
            UserId = userId,
            Background = string.Empty,
        };
        investorProfile.PhotoFileId = asset.Id;
        if (profile.InvestorProfile is null)
            profile.InvestorProfile = investorProfile;

        await userProfileRepository.SaveChangesAsync(ct);
        var updated = await userProfileRepository.GetWithInvestorProfileAsync(userId, ct)
            ?? throw new InvalidOperationException("Failed to reload investor profile.");
        return MapInvestorToDto(updated.InvestorProfile
            ?? throw new InvalidOperationException("Failed to reload investor profile."));
    }

    public async Task<FileAssetDto> GetOwnedFileAssetAsync(Guid userId, Guid fileId, CancellationToken ct = default)
    {
        var asset = await userProfileRepository.GetFileAssetByIdAsync(fileId, ct)
            ?? throw new KeyNotFoundException("File not found.");

        if (asset.OwnerId != userId ||
            asset.Bucket != "vennext-files" ||
            !IsOwnedPath(asset.Path, userId))
            throw new UnauthorizedAccessException("You are not authorized to access this file.");

        return new FileAssetDto(asset.Id, asset.OwnerId, asset.Bucket, asset.Path,
            asset.OriginalName, asset.ContentType, asset.SizeBytes);
    }

    public async Task<FileAssetDto> RegisterFileAssetAsync(Guid userId, RegisterFileAssetRequest request, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(request.Path) ||
            string.IsNullOrWhiteSpace(request.OriginalName) ||
            string.IsNullOrWhiteSpace(request.ContentType))
            throw new ArgumentException("File metadata is incomplete.");

        if (!IsOwnedPath(request.Path, userId))
            throw new UnauthorizedAccessException("File path is not owned by the authenticated user.");

        var allowedImageTypes = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        {
            "image/jpeg", "image/png", "image/webp"
        };
        var isPdf = request.ContentType.Equals("application/pdf", StringComparison.OrdinalIgnoreCase);
        var isImage = allowedImageTypes.Contains(request.ContentType);
        var isProfileImage = OwnedFilePath.IsOwnedInFolder(request.Path, "profiles", userId);
        var isStartupFile = OwnedFilePath.IsOwnedInFolder(request.Path, "startups", userId);
        var isDealDocument = OwnedFilePath.IsOwnedInFolder(request.Path, "deals", userId);
        var isSupportedType = isProfileImage
            ? isImage
            : isStartupFile
                ? isImage || isPdf
                : isDealDocument && isPdf;

        if (!isSupportedType)
            throw new ArgumentException("Unsupported file type.");

        var maxBytes = isPdf ? 20L * 1024 * 1024 : 2L * 1024 * 1024;
        if (request.SizeBytes <= 0 || request.SizeBytes > maxBytes)
            throw new ArgumentException("File size is outside the allowed limit.");

        var asset = new FileAsset
        {
            OwnerId = userId,
            Bucket = "vennext-files",
            Path = request.Path,
            OriginalName = request.OriginalName,
            ContentType = request.ContentType,
            SizeBytes = request.SizeBytes
        };

        await userProfileRepository.AddFileAssetAsync(asset, ct);
        await userProfileRepository.SaveChangesAsync(ct);

        return new FileAssetDto(asset.Id, asset.OwnerId, asset.Bucket, asset.Path,
            asset.OriginalName, asset.ContentType, asset.SizeBytes);
    }

    private static ExperienceLevel? ParseExperience(string? value)
    {
        if (string.IsNullOrWhiteSpace(value))
            return null;
        if (Enum.TryParse<ExperienceLevel>(value, true, out var experience))
            return experience;

        throw new ArgumentException("Investment experience is not supported.");
    }

    private static void ValidateOwnedFile(FileAsset asset, Guid userId, string folder, string contentTypePrefix)
    {
        if (asset.OwnerId != userId ||
            asset.Bucket != "vennext-files" ||
            !OwnedFilePath.IsOwnedInFolder(asset.Path, folder, userId) ||
            !asset.ContentType.StartsWith(contentTypePrefix, StringComparison.OrdinalIgnoreCase))
            throw new UnauthorizedAccessException("The selected file is not owned by this profile.");
    }

    private static bool IsOwnedPath(string path, Guid userId) => OwnedFilePath.IsOwned(path, userId);

    private static UserProfileDto MapToDto(Domain.Entities.UserProfile p)
    {
        return new UserProfileDto(
            p.Id,
            p.Email,
            p.FullName,
            p.Organization,
            p.CountryId,
            p.Country?.Name,
            p.TimeZone,
            p.Role,
            p.IsSuspended,
            new NotificationPreferencesDto(
                p.Notifications.Offers,
                p.Notifications.Updates,
                p.Notifications.Meetings,
                p.Notifications.Messages,
                p.Notifications.Digest),
            p.InvestorProfile?.Id);
    }

    private static InvestorProfileDto MapInvestorToDto(InvestorProfile p)
    {
        return new InvestorProfileDto(
            p.Id,
            p.UserId,
            p.PhotoFileId,
            p.Background,
            p.Experience?.ToString(),
            p.MinTicket,
            p.MaxTicket,
            (int)p.Stages,
            (int)p.Partnerships,
            p.Industries.Select(i => new InvestorIndustryDto(i.CategoryId, i.Category.Name, i.Kind)).ToList(),
            p.Geographies.Select(g => new InvestorGeographyDto(g.CountryId, g.Country.Name)).ToList(),
            p.Investments.Select(inv => new PastInvestmentDto(inv.Id, inv.Company, inv.Year, inv.Amount)).ToList(),
            (int)p.ValueAdded,
            p.ValueNote);
    }
}
