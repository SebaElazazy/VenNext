using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VenNext.Application.DTOs;
using VenNext.Application.Interfaces.Services;
using VenNext.Domain.Enums;

namespace VenNext.Api.Controllers;

/// <summary>Startup profiles: browse, create, update, submit for review, admin review.</summary>
[ApiController]
[Route("api/v1/[controller]")]
public class StartupsController : ControllerBase
{
    private readonly IStartupService _startupService;

    public StartupsController(IStartupService startupService)
    {
        _startupService = startupService;
    }

    private Guid CurrentUserId => Guid.Parse(User.FindFirst("sub")?.Value ?? Guid.Empty.ToString());

    /// <summary>List startups with optional filters.</summary>
    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<ICollection<StartupListItem>>> List(
        [FromQuery] StartupStatus? status,
        [FromQuery] int? categoryId,
        [FromQuery] int? countryId,
        [FromQuery] string? stage,
        [FromQuery] bool publishedOnly = true,
        CancellationToken ct = default)
    {
        var startups = await _startupService.GetStartupsAsync(status, categoryId, countryId, stage, publishedOnly, ct);
        return Ok(startups);
    }

    /// <summary>Get a single startup by id.</summary>
    [HttpGet("{id:guid}")]
    [AllowAnonymous]
    public async Task<ActionResult<StartupDto>> Get(Guid id, CancellationToken ct = default)
    {
        var startup = await _startupService.GetStartupAsync(id, ct);
        if (startup is null)
            return NotFound();

        var canViewDraft = User.Identity?.IsAuthenticated == true &&
            (startup.OwnerId == CurrentUserId ||
             User.IsInRole("Admin") ||
             User.HasClaim("app_role", UserRole.Admin.ToString()));

        if (startup.Status != StartupStatus.Published && !canViewDraft)
            return NotFound();

        if (startup.Status == StartupStatus.Published &&
            User.HasClaim("app_role", UserRole.Investor.ToString()) &&
            Guid.TryParse(User.FindFirst("sub")?.Value, out var investorId))
            await _startupService.RecordInvestorViewAsync(id, investorId, ct);

        return Ok(startup);
    }

    /// <summary>List startups owned by the authenticated founder.</summary>
    [HttpGet("mine")]
    [Authorize(Policy = "FounderOnly")]
    public async Task<ActionResult<ICollection<StartupDto>>> Mine(CancellationToken ct = default)
    {
        var startups = await _startupService.GetOwnedStartupsAsync(CurrentUserId, ct);
        return Ok(startups);
    }

    /// <summary>Create a new startup (draft). Founder only.</summary>
    [HttpPost]
    [Authorize(Policy = "FounderOnly")]
    public async Task<ActionResult<StartupDto>> Create([FromBody] CreateStartupRequest request, CancellationToken ct = default)
    {
        try
        {
            var startup = await _startupService.CreateStartupAsync(request, CurrentUserId, ct);
            return CreatedAtAction(nameof(Get), new { id = startup.Id }, startup);
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    /// <summary>Update a startup. Founder only, owner of the startup.</summary>
    [HttpPut("{id:guid}")]
    [Authorize(Policy = "FounderOnly")]
    public async Task<ActionResult<StartupDto>> Update(Guid id, [FromBody] UpdateStartupRequest request, CancellationToken ct = default)
    {
        try
        {
            var startup = await _startupService.UpdateStartupAsync(id, request, CurrentUserId, ct);
            return Ok(startup);
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    /// <summary>Submit a startup for review. Founder only, owner of the startup.</summary>
    [HttpPost("{id:guid}/submit")]
    [Authorize(Policy = "FounderOnly")]
    public async Task<ActionResult> SubmitForReview(Guid id, CancellationToken ct = default)
    {
        try
        {
            await _startupService.SubmitForReviewAsync(id, CurrentUserId, ct);
            return NoContent();
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }

    /// <summary>Review (approve/reject/request changes) a startup. Admin only.</summary>
    [HttpPost("{id:guid}/review")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<ActionResult> Review(Guid id, [FromBody] ReviewStartupRequest request, CancellationToken ct = default)
    {
        try
        {
            await _startupService.ReviewStartupAsync(id, request, CurrentUserId, ct);
            return NoContent();
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }
}
