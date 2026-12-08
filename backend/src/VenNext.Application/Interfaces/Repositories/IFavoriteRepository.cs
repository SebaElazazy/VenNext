using VenNext.Domain.Entities;

namespace VenNext.Application.Interfaces.Repositories;

public interface IFavoriteRepository
{
    Task<ICollection<Favorite>> ListByInvestorAsync(Guid investorId, CancellationToken ct = default);
    Task<Favorite?> GetAsync(Guid investorId, Guid startupId, CancellationToken ct = default);
    Task<bool> ExistsAsync(Guid investorId, Guid startupId, CancellationToken ct = default);
    Task AddAsync(Favorite favorite, CancellationToken ct = default);
    void Remove(Favorite favorite);
    Task<int> SaveChangesAsync(CancellationToken ct = default);
}
