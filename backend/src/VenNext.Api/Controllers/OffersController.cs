using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VenNext.Application.DTOs;
using VenNext.Application.Interfaces.Services;

namespace VenNext.Api.Controllers;

/// <summary>Offers: investors send offers to startups, founders respond.</summary>
[ApiController]
[Route("api/v1/[controller]")]
[Authorize]
public class OffersController : ControllerBase
{
    private readonly IOfferService _offerService;

    public OffersController(IOfferService offerService)
    {
        _offerService = offerService;
    }

    private Guid CurrentUserId => Guid.Parse(User.FindFirst("sub")?.Value ?? Guid.Empty.ToString());

    /// <summary>Create an offer. Investor only.</summary>
    [HttpPost]
    [Authorize(Policy = "InvestorOnly")]
    public async Task<ActionResult<OfferDto>> Create([FromBody] CreateOfferRequest request, CancellationToken ct = default)
    {
        try
        {
            var offer = await _offerService.CreateOfferAsync(request, CurrentUserId, ct);
            return CreatedAtAction(nameof(Get), new { offerId = offer.Id }, offer);
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    /// <summary>Get an offer by id (party to the offer only).</summary>
    [HttpGet("{offerId:guid}")]
    public async Task<ActionResult<OfferDto>> Get(Guid offerId, CancellationToken ct = default)
    {
        try
        {
            var offer = await _offerService.GetOfferAsync(offerId, CurrentUserId, ct);
            return offer is not null ? Ok(offer) : NotFound();
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }

    /// <summary>List offers for a startup (founder of the startup).</summary>
    [HttpGet("startup/{startupId:guid}")]
    public async Task<ActionResult<ICollection<OfferSummaryDto>>> ForStartup(Guid startupId, CancellationToken ct = default)
    {
        try
        {
            var offers = await _offerService.GetOffersForStartupAsync(startupId, CurrentUserId, ct);
            return Ok(offers);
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

    /// <summary>List offers sent by an investor (investor only).</summary>
    [HttpGet("investor")]
    [Authorize(Policy = "InvestorOnly")]
    public async Task<ActionResult<ICollection<OfferSummaryDto>>> ForInvestor(CancellationToken ct = default)
    {
        var offers = await _offerService.GetOffersForInvestorAsync(CurrentUserId, ct);
        return Ok(offers);
    }

    /// <summary>Respond to an offer (accept, reject, counter). Party to the offer only.</summary>
    [HttpPost("{offerId:guid}/respond")]
    public async Task<ActionResult<OfferDto>> Respond(Guid offerId, [FromBody] RespondOfferRequest request, CancellationToken ct = default)
    {
        try
        {
            var offer = await _offerService.RespondAsync(offerId, request, CurrentUserId, ct);
            return Ok(offer);
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    /// <summary>Withdraw a pending offer. Investor only, owner of the offer.</summary>
    [HttpPost("{offerId:guid}/withdraw")]
    [Authorize(Policy = "InvestorOnly")]
    public async Task<ActionResult> Withdraw(Guid offerId, CancellationToken ct = default)
    {
        try
        {
            await _offerService.WithdrawAsync(offerId, CurrentUserId, ct);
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
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }
}
