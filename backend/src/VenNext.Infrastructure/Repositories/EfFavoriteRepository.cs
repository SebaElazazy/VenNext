using Microsoft.EntityFrameworkCore;
using VenNext.Application.Interfaces.Repositories;
using VenNext.Domain.Entities;

namespace VenNext.Infrastructure.Repositories;

public sealed class EfFavoriteRepository(Persistence.AppDbContext context) : IFavoriteRepository
{
    public async Task<ICollection<Favorite>> ListByInvestorAsync(Guid investorId, CancellationToken ct = default) =>
        await context.Favorites
            .Include(favorite => favorite.Startup)
                .ThenInclude(startup => startup.Category)
            .Include(favorite => favorite.Startup)
                .ThenInclude(startup => startup.Country)
            .Where(favorite => favorite.InvestorId == investorId)
            .Where(favorite => favorite.Startup.Status == Domain.Enums.StartupStatus.Published)
            .OrderByDescending(favorite => favorite.CreatedAt)
            .ToListAsync(ct);

    public Task<Favorite?> GetAsync(Guid investorId, Guid startupId, CancellationToken ct = default) =>
        context.Favorites
            .Include(favorite => favorite.Startup)
                .ThenInclude(startup => startup.Category)
            .Include(favorite => favorite.Startup)
                .ThenInclude(startup => startup.Country)
            .FirstOrDefaultAsync(favorite => favorite.InvestorId == investorId && favorite.StartupId == startupId, ct);

    public Task<bool> ExistsAsync(Guid investorId, Guid startupId, CancellationToken ct = default) =>
        context.Favorites.AnyAsync(favorite => favorite.InvestorId == investorId && favorite.StartupId == startupId, ct);

    public Task AddAsync(Favorite favorite, CancellationToken ct = default) =>
        context.Favorites.AddAsync(favorite, ct).AsTask();

    public void Remove(Favorite favorite) => context.Favorites.Remove(favorite);

    public Task<int> SaveChangesAsync(CancellationToken ct = default) => context.SaveChangesAsync(ct);
}
