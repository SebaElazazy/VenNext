using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VenNext.Application.DTOs;
using VenNext.Application.Interfaces.Services;

namespace VenNext.Api.Controllers;

/// <summary>Dashboards: founder, investor, admin console.</summary>
[ApiController]
[Route("api/v1/[controller]")]
[Authorize]
public class DashboardsController : ControllerBase
{
    private readonly IDashboardService _dashboardService;

    public DashboardsController(IDashboardService dashboardService)
    {
        _dashboardService = dashboardService;
    }

    private Guid CurrentUserId => Guid.Parse(User.FindFirst("sub")?.Value ?? Guid.Empty.ToString());

    /// <summary>Founder dashboard.</summary>
    [HttpGet("founder")]
    [Authorize(Policy = "FounderOnly")]
    public async Task<ActionResult<FounderDashboardDto>> Founder(CancellationToken ct = default)
    {
        var dashboard = await _dashboardService.FounderDashboardAsync(CurrentUserId, ct);
        return Ok(dashboard);
    }

    /// <summary>Investor dashboard.</summary>
    [HttpGet("investor")]
    [Authorize(Policy = "InvestorOnly")]
    public async Task<ActionResult<InvestorDashboardDto>> Investor(CancellationToken ct = default)
    {
        var dashboard = await _dashboardService.InvestorDashboardAsync(CurrentUserId, ct);
        return Ok(dashboard);
    }

    /// <summary>Admin console: stats, queue, reports.</summary>
    [HttpGet("admin")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<ActionResult<AdminDashboardDto>> Admin(CancellationToken ct = default)
    {
        return Ok(await _dashboardService.AdminConsoleAsync(ct));
    }
}
