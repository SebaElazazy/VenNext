using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VenNext.Application.DTOs;
using VenNext.Application.Interfaces.Services;

namespace VenNext.Api.Controllers;

/// <summary>Reference data: categories and countries.</summary>
[ApiController]
[Route("api/v1/reference-data")]
[Authorize]
public class ReferenceDataController : ControllerBase
{
    private readonly IReferenceDataService _referenceDataService;

    public ReferenceDataController(IReferenceDataService referenceDataService)
    {
        _referenceDataService = referenceDataService;
    }

    /// <summary>List active industry categories.</summary>
    [HttpGet("categories")]
    public async Task<ActionResult<ICollection<CategoryDto>>> Categories(CancellationToken ct = default)
    {
        var categories = await _referenceDataService.GetCategoriesAsync(ct);
        return Ok(categories);
    }

    /// <summary>List active countries.</summary>
    [HttpGet("countries")]
    public async Task<ActionResult<ICollection<CountryDto>>> Countries(CancellationToken ct = default)
    {
        var countries = await _referenceDataService.GetCountriesAsync(ct);
        return Ok(countries);
    }
}
