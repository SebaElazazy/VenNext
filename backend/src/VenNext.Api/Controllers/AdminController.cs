using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VenNext.Application.DTOs;
using VenNext.Application.Interfaces.Services;

namespace VenNext.Api.Controllers;

/// <summary>Admin operations: reports, categories, startup review.</summary>
[ApiController]
[Route("api/v1/admin")]
[Authorize(Policy = "AdminOnly")]
public class AdminController : ControllerBase
{
    private readonly IAdminService _adminService;

    public AdminController(IAdminService adminService)
    {
        _adminService = adminService;
    }

    private Guid CurrentUserId => Guid.Parse(User.FindFirst("sub")?.Value ?? Guid.Empty.ToString());

    /// <summary>List all reports.</summary>
    [HttpGet("reports")]
    public async Task<ActionResult<ICollection<ReportDto>>> Reports(CancellationToken ct = default)
    {
        var reports = await _adminService.GetReportsAsync(ct);
        return Ok(reports);
    }

    /// <summary>Resolve a report.</summary>
    [HttpPost("reports/{reportId:guid}/resolve")]
    public async Task<ActionResult> ResolveReport(Guid reportId, [FromBody] ResolveReportRequest request, CancellationToken ct = default)
    {
        try
        {
            await _adminService.ResolveReportAsync(reportId, request, CurrentUserId, ct);
            return NoContent();
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    /// <summary>List all categories.</summary>
    [HttpGet("categories")]
    public async Task<ActionResult<ICollection<CategoryDto>>> Categories(CancellationToken ct = default)
    {
        var categories = await _adminService.GetCategoriesAsync(ct);
        return Ok(categories);
    }

    /// <summary>Create a category.</summary>
    [HttpPost("categories")]
    public async Task<ActionResult<CategoryDto>> CreateCategory([FromBody] CategoryUpsertRequest request, CancellationToken ct = default)
    {
        var category = await _adminService.CreateCategoryAsync(request, ct);
        return CreatedAtAction(nameof(Categories), new { id = category.Id }, category);
    }

    /// <summary>Update a category.</summary>
    [HttpPut("categories/{id:int}")]
    public async Task<ActionResult<CategoryDto>> UpdateCategory(int id, [FromBody] CategoryUpsertRequest request, CancellationToken ct = default)
    {
        var category = await _adminService.UpdateCategoryAsync(id, request, ct);
        return category is not null ? Ok(category) : NotFound();
    }

    /// <summary>Delete a category.</summary>
    [HttpDelete("categories/{id:int}")]
    public async Task<ActionResult> DeleteCategory(int id, CancellationToken ct = default)
    {
        var deleted = await _adminService.DeleteCategoryAsync(id, ct);
        return deleted ? NoContent() : NotFound();
    }

    /// <summary>Review (approve/reject/request changes) a startup.</summary>
    [HttpPost("startups/{startupId:guid}/review")]
    public async Task<ActionResult> ReviewStartup(Guid startupId, [FromBody] ReviewStartupRequest request, CancellationToken ct = default)
    {
        try
        {
            await _adminService.ReviewStartupAsync(startupId, request, CurrentUserId, ct);
            return NoContent();
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }
}
