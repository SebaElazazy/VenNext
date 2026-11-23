using System.Security.Claims;
using Microsoft.AspNetCore.Authentication;
using Microsoft.EntityFrameworkCore;
using VenNext.Infrastructure.Persistence;

namespace VenNext.Api.Auth;

public sealed class AppClaimsTransformation(AppDbContext dbContext) : IClaimsTransformation
{
    public async Task<ClaimsPrincipal> TransformAsync(ClaimsPrincipal principal)
    {
        if (principal.Identity?.IsAuthenticated != true ||
            principal.HasClaim(claim => claim.Type is "app_role" or "app_suspended"))
        {
            return principal;
        }

        var subject = principal.FindFirst("sub")?.Value;
        if (!Guid.TryParse(subject, out var userId))
        {
            return principal;
        }

        var profile = await dbContext.UserProfiles
            .AsNoTracking()
            .Where(userProfile => userProfile.Id == userId)
            .Select(userProfile => new { userProfile.Role, userProfile.IsSuspended })
            .SingleOrDefaultAsync();

        if (profile is null || principal.Identity is not ClaimsIdentity identity)
        {
            return principal;
        }

        identity.AddClaim(new Claim("app_role", profile.Role.ToString()));

        if (profile.IsSuspended)
        {
            identity.AddClaim(new Claim("app_suspended", "true"));
        }

        return principal;
    }
}