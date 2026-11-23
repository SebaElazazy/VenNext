using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

[ApiController]
[Route("api/v1/test")]
public class TestController : ControllerBase
{
    [HttpGet("admin")]
    [Authorize(Policy = "AdminOnly")]
    public IActionResult Admin() => Ok("admin ok");

    [HttpGet("founder")]
    [Authorize(Policy = "FounderOnly")]
    public IActionResult Founder() => Ok("founder ok");
}