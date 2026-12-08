using VenNext.Application.DTOs;
using VenNext.Application.Interfaces.Repositories;
using VenNext.Application.Interfaces.Services;
using VenNext.Domain.Entities;
using VenNext.Domain.Enums;

namespace VenNext.Application.Services;

public sealed class FavoriteService(
    IFavoriteRepository favoriteRepository,
    IStartupRepository startupRepository) : IFavoriteService
{
    public async Task<ICollection<FavoriteStartupDto>> GetFavoritesAsync(Guid investorId, CancellationToken ct = default)
    {
        var favorites = await favoriteRepository.ListByInvestorAsync(investorId, ct);
        return favorites.Select(favorite => Map(favorite.Startup)).ToList();
    }

    public async Task<FavoriteStateDto> GetFavoriteStateAsync(Guid investorId, Guid startupId, CancellationToken ct = default) =>
        new(startupId, await favoriteRepository.ExistsAsync(investorId, startupId, ct));

    public async Task<FavoriteStartupDto> AddFavoriteAsync(Guid investorId, Guid startupId, CancellationToken ct = default)
    {
        var startup = await startupRepository.GetByIdAsync(startupId, ct);
        if (startup is null || startup.Status != StartupStatus.Published)
            throw new KeyNotFoundException("Published startup not found.");

        var existing = await favoriteRepository.GetAsync(investorId, startupId, ct);
        if (existing is not null)
            return Map(existing.Startup);

        await favoriteRepository.AddAsync(new Favorite
        {
            InvestorId = investorId,
            StartupId = startupId,
            Startup = startup,
        }, ct);
        await favoriteRepository.SaveChangesAsync(ct);

        return Map(startup);
    }

    public async Task RemoveFavoriteAsync(Guid investorId, Guid startupId, CancellationToken ct = default)
    {
        var favorite = await favoriteRepository.GetAsync(investorId, startupId, ct);
        if (favorite is null)
            return;

        favoriteRepository.Remove(favorite);
        await favoriteRepository.SaveChangesAsync(ct);
    }

    private static FavoriteStartupDto Map(Startup startup) =>
        new(startup.Id, startup.Name, startup.Category?.Name, startup.Country?.Name, startup.Stage?.ToString());
}
