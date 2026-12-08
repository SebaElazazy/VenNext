using VenNext.Application.DTOs;

namespace VenNext.Application.Interfaces.Services;

public interface IFavoriteService
{
    Task<ICollection<FavoriteStartupDto>> GetFavoritesAsync(Guid investorId, CancellationToken ct = default);
    Task<FavoriteStateDto> GetFavoriteStateAsync(Guid investorId, Guid startupId, CancellationToken ct = default);
    Task<FavoriteStartupDto> AddFavoriteAsync(Guid investorId, Guid startupId, CancellationToken ct = default);
    Task RemoveFavoriteAsync(Guid investorId, Guid startupId, CancellationToken ct = default);
}
