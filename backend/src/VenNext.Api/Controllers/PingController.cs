using Microsoft.AspNetCore.Mvc;

namespace VenNext.Api.Controllers;

/// <summary>Smoke-test endpoint to confirm the API starts. Safe to delete once real controllers exist.</summary>
[ApiController]
[Route("api/v1/[controller]")]
public class PingController : ControllerBase
{
    [HttpGet]
    public IActionResult Get() => Ok(new { status = "ok", service = "VenNext.Api" });
}
