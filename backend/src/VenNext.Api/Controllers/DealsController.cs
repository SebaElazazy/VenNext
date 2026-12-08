using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VenNext.Api.Services;
using VenNext.Application.DTOs;
using VenNext.Application.Interfaces.Services;

namespace VenNext.Api.Controllers;

/// <summary>Deal Room: messages, meetings, files between a founder and an investor.</summary>
[ApiController]
[Route("api/v1/[controller]")]
[Authorize]
public class DealsController : ControllerBase
{
    private readonly IDealService _dealService;
    private readonly SupabaseStorageSigner _storageSigner;

    public DealsController(IDealService dealService, IConfiguration configuration)
    {
        _dealService = dealService;
        _storageSigner = new SupabaseStorageSigner(configuration);
    }

    private Guid CurrentUserId => Guid.Parse(User.FindFirst("sub")?.Value ?? Guid.Empty.ToString());

    /// <summary>List deal rooms for the authenticated user.</summary>
    [HttpGet]
    public async Task<ActionResult<ICollection<DealDto>>> List(CancellationToken ct = default)
    {
        return Ok(await _dealService.GetDealsForUserAsync(CurrentUserId, ct));
    }

    /// <summary>Get a deal room (party to the deal only).</summary>
    [HttpGet("{dealId:guid}")]
    public async Task<ActionResult<DealDto>> Get(Guid dealId, CancellationToken ct = default)
    {
        var deal = await _dealService.GetDealAsync(dealId, CurrentUserId, ct);
        return deal is not null ? Ok(deal) : NotFound();
    }

    /// <summary>Add a message to a deal room. Party to the deal only.</summary>
    [HttpPost("{dealId:guid}/messages")]
    public async Task<ActionResult<DealMessageDto>> AddMessage(Guid dealId, [FromBody] CreateDealMessageRequest request, CancellationToken ct = default)
    {
        try
        {
            var message = await _dealService.AddMessageAsync(dealId, request, CurrentUserId, ct);
            return Ok(message);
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

    /// <summary>Share a previously uploaded private file with both deal parties.</summary>
    [HttpPost("{dealId:guid}/files")]
    public async Task<ActionResult<DealFileDto>> AddFile(
        Guid dealId,
        [FromBody] CreateDealFileRequest request,
        CancellationToken ct = default)
    {
        try
        {
            return Ok(await _dealService.AddFileAsync(dealId, request, CurrentUserId, ct));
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

    /// <summary>Issue a short-lived URL for a file shared with this deal's authenticated parties.</summary>
    [HttpGet("{dealId:guid}/files/{fileId:guid}/signed-url")]
    public async Task<ActionResult<SignedFileUrlDto>> GetSignedFileUrl(
        Guid dealId,
        Guid fileId,
        CancellationToken ct = default)
    {
        try
        {
            var asset = await _dealService.GetDealFileAssetAsync(dealId, fileId, CurrentUserId, ct);
            return Ok(new SignedFileUrlDto(await _storageSigner.CreateSignedUrlAsync(asset.Bucket, asset.Path, ct)));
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

    /// <summary>Create a meeting with proposed slots. Party to the deal only.</summary>
    [HttpPost("{dealId:guid}/meetings")]
    public async Task<ActionResult<MeetingDto>> CreateMeeting(Guid dealId, [FromBody] CreateMeetingRequest request, CancellationToken ct = default)
    {
        try
        {
            var meeting = await _dealService.CreateMeetingAsync(dealId, request, CurrentUserId, ct);
            return Ok(meeting);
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

    /// <summary>Confirm a meeting by selecting a slot. Party to the deal only.</summary>
    [HttpPost("meetings/{meetingId:guid}/confirm")]
    public async Task<ActionResult<MeetingDto>> ConfirmMeeting(Guid meetingId, [FromQuery] Guid slotId, CancellationToken ct = default)
    {
        try
        {
            var meeting = await _dealService.ConfirmMeetingAsync(meetingId, slotId, CurrentUserId, ct);
            return Ok(meeting);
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
}
