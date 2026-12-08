using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using VenNext.Domain.Enums;
using VenNext.Infrastructure.Persistence;

namespace VenNext.Api.Auth;

public sealed class DatabaseUserContextMiddleware(RequestDelegate next)
{
    public async Task InvokeAsync(HttpContext context, AppDbContext dbContext)
    {
        var ct = context.RequestAborted;
        var identity = context.User.Identity as ClaimsIdentity;
        var subject = context.User.FindFirst("sub")?.Value;
        if (identity?.IsAuthenticated != true || !Guid.TryParse(subject, out var userId))
        {
            await next(context);
            return;
        }

        await using var transaction = await dbContext.Database.BeginTransactionAsync(ct);
        try
        {
            await SetContextAsync(dbContext, "vennext.user_id", userId.ToString(), ct);
            await SetContextAsync(dbContext, "vennext.user_role", string.Empty, ct);
            await SetContextAsync(dbContext, "vennext.user_suspended", "false", ct);

            var profile = await dbContext.UserProfiles
                .AsNoTracking()
                .Where(profile => profile.Id == userId)
                .Select(profile => new { profile.Role, profile.IsSuspended })
                .SingleOrDefaultAsync(ct);

            RemoveClaim(identity, "app_role");
            RemoveClaim(identity, "app_suspended");

            if (profile is not null)
            {
                var role = profile.Role.ToString();
                await SetContextAsync(dbContext, "vennext.user_role", role, ct);
                await SetContextAsync(dbContext, "vennext.user_suspended", profile.IsSuspended ? "true" : "false", ct);
                identity.AddClaim(new Claim("app_role", role));
                if (profile.IsSuspended)
                    identity.AddClaim(new Claim("app_suspended", "true"));
            }

            await next(context);

            if (context.Response.StatusCode < StatusCodes.Status400BadRequest)
                await transaction.CommitAsync(ct);
            else
                await transaction.RollbackAsync(ct);
        }
        catch
        {
            await transaction.RollbackAsync(CancellationToken.None);
            throw;
        }
    }

    private static Task<int> SetContextAsync(AppDbContext dbContext, string setting, string value, CancellationToken ct) =>
        dbContext.Database.ExecuteSqlInterpolatedAsync(
            $"SELECT set_config({setting}, {value}, true)",
            ct);

    private static void RemoveClaim(ClaimsIdentity identity, string claimType)
    {
        foreach (var claim in identity.FindAll(claimType).ToList())
            identity.RemoveClaim(claim);
    }
}
