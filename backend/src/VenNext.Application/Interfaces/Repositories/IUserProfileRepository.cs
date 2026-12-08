using VenNext.Domain.Entities;

namespace VenNext.Application.Interfaces.Repositories;

public interface IUserProfileRepository : IRepository<UserProfile, Guid>
{
    Task<UserProfile?> GetWithInvestorProfileAsync(Guid id, CancellationToken ct = default);
    Task<UserProfile?> GetByEmailAsync(string email, CancellationToken ct = default);
    Task<bool> EmailExistsAsync(string email, Guid? excludeUserId = null, CancellationToken ct = default);
    Task<FileAsset?> GetFileAssetByIdAsync(Guid id, CancellationToken ct = default);
    Task AddFileAssetAsync(FileAsset asset, CancellationToken ct = default);
}
