using VenNext.Application.DTOs;

namespace VenNext.Application.Interfaces.Services;

public interface IProfileService
{
    Task<UserProfileDto> CreateProfileAsync(Guid userId, string email, CreateUserProfileRequest request, CancellationToken ct = default);
    Task<UserProfileDto?> GetProfileAsync(Guid userId, CancellationToken ct = default);
    Task<UserProfileDto> UpdateProfileAsync(Guid userId, UpdateUserProfileRequest request, CancellationToken ct = default);
    Task<InvestorProfileDto?> GetInvestorProfileAsync(Guid userId, CancellationToken ct = default);
    Task<InvestorProfileDto> UpsertInvestorProfileAsync(Guid userId, UpsertInvestorProfileRequest request, CancellationToken ct = default);
    Task<InvestorProfileDto> UpdateInvestorPhotoAsync(Guid userId, Guid fileId, CancellationToken ct = default);
    Task<FileAssetDto> GetOwnedFileAssetAsync(Guid userId, Guid fileId, CancellationToken ct = default);
    Task<FileAssetDto> RegisterFileAssetAsync(Guid userId, RegisterFileAssetRequest request, CancellationToken ct = default);
}
