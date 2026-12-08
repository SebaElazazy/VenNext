using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VenNext.Application.DTOs;
using VenNext.Application.Interfaces.Services;

namespace VenNext.Api.Controllers;

[ApiController]
[Route("api/v1/[controller]")]
[Authorize(Policy = "InvestorOnly")]
public sealed class FavoritesController(IFavoriteService favoriteService) : ControllerBase
{
    private Guid CurrentUserId => Guid.Parse(User.FindFirst("sub")?.Value ?? Guid.Empty.ToString());

    [HttpGet]
    public async Task<ActionResult<ICollection<FavoriteStartupDto>>> List(CancellationToken ct = default) =>
        Ok(await favoriteService.GetFavoritesAsync(CurrentUserId, ct));

    [HttpGet("{startupId:guid}")]
    public async Task<ActionResult<FavoriteStateDto>> GetState(Guid startupId, CancellationToken ct = default) =>
        Ok(await favoriteService.GetFavoriteStateAsync(CurrentUserId, startupId, ct));

    [HttpPut("{startupId:guid}")]
    public async Task<ActionResult<FavoriteStartupDto>> Add(Guid startupId, CancellationToken ct = default)
    {
        try
        {
            return Ok(await favoriteService.AddFavoriteAsync(CurrentUserId, startupId, ct));
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    [HttpDelete("{startupId:guid}")]
    public async Task<IActionResult> Remove(Guid startupId, CancellationToken ct = default)
    {
        await favoriteService.RemoveFavoriteAsync(CurrentUserId, startupId, ct);
        return NoContent();
    }
}
