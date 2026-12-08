using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VenNext.Api.Services;
using VenNext.Application.DTOs;
using VenNext.Application.Interfaces.Services;

namespace VenNext.Api.Controllers;

/// <summary>User profiles and investor profiles.</summary>
[ApiController]
[Route("api/v1/[controller]")]
[Authorize]
public class ProfilesController : ControllerBase
{
    private readonly IProfileService _profileService;
    private readonly SupabaseStorageSigner _storageSigner;

    public ProfilesController(IProfileService profileService, IConfiguration configuration)
    {
        _profileService = profileService;
        _storageSigner = new SupabaseStorageSigner(configuration);
    }

    private Guid CurrentUserId => Guid.Parse(User.FindFirst("sub")?.Value ?? Guid.Empty.ToString());

    /// <summary>Create the application profile for the authenticated Supabase user.</summary>
    [HttpPost("me")]
    public async Task<ActionResult<UserProfileDto>> CreateMe(
        [FromBody] CreateUserProfileRequest request,
        CancellationToken ct = default)
    {
        var email = User.FindFirst("email")?.Value;

        if (string.IsNullOrWhiteSpace(email))
            return Unauthorized();

        try
        {
            var profile = await _profileService.CreateProfileAsync(
                CurrentUserId, email, request, ct);

            return Ok(profile);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
    }

    /// <summary>Get the current user's profile.</summary>
    [HttpGet("me")]
    public async Task<ActionResult<UserProfileDto>> Me(CancellationToken ct = default)
    {
        var profile = await _profileService.GetProfileAsync(CurrentUserId, ct);
        return profile is not null ? Ok(profile) : NotFound();
    }

    /// <summary>Update the current user's profile.</summary>
    [HttpPut("me")]
    public async Task<ActionResult<UserProfileDto>> UpdateMe([FromBody] UpdateUserProfileRequest request, CancellationToken ct = default)
    {
        try
        {
            var profile = await _profileService.UpdateProfileAsync(CurrentUserId, request, ct);
            return Ok(profile);
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    /// <summary>Register private Storage metadata after a successful upload.</summary>
    [HttpPost("me/files")]
    public async Task<ActionResult<FileAssetDto>> RegisterFile([FromBody] RegisterFileAssetRequest request, CancellationToken ct = default)
    {
        try
        {
            var asset = await _profileService.RegisterFileAssetAsync(CurrentUserId, request, ct);
            return Ok(asset);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }

    /// <summary>Issue a short-lived URL for a file owned by the authenticated user.</summary>
    [HttpGet("me/files/{fileId:guid}/signed-url")]
    public async Task<ActionResult<SignedFileUrlDto>> GetSignedFileUrl(Guid fileId, CancellationToken ct = default)
    {
        try
        {
            var asset = await _profileService.GetOwnedFileAssetAsync(CurrentUserId, fileId, ct);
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

    /// <summary>Get the current user's investor profile.</summary>
    [HttpGet("me/investor")]
    [Authorize(Policy = "InvestorOnly")]
    public async Task<ActionResult<InvestorProfileDto>> InvestorMe(CancellationToken ct = default)
    {
        var profile = await _profileService.GetInvestorProfileAsync(CurrentUserId, ct);
        return profile is not null ? Ok(profile) : NotFound();
    }

    /// <summary>Upsert the current user's investor profile. Investor only.</summary>
    [HttpPut("me/investor")]
    [Authorize(Policy = "InvestorOnly")]
    public async Task<ActionResult<InvestorProfileDto>> UpsertInvestor([FromBody] UpsertInvestorProfileRequest request, CancellationToken ct = default)
    {
        try
        {
            var profile = await _profileService.UpsertInvestorProfileAsync(CurrentUserId, request, ct);
            return Ok(profile);
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    /// <summary>Associate an uploaded photo with the authenticated investor profile.</summary>
    [HttpPut("me/investor/photo")]
    [Authorize(Policy = "InvestorOnly")]
    public async Task<ActionResult<InvestorProfileDto>> UpdateInvestorPhoto(
        [FromBody] UpdateInvestorPhotoRequest request,
        CancellationToken ct = default)
    {
        try
        {
            return Ok(await _profileService.UpdateInvestorPhotoAsync(CurrentUserId, request.FileId, ct));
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
