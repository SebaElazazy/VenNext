using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using VenNext.Infrastructure.Persistence;

namespace VenNext.Infrastructure;

public static class DependencyInjection
{
    /// <summary>Registers EF Core against the Supabase Postgres connection string (ConnectionStrings:Supabase).</summary>
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        var connection = configuration.GetConnectionString("Supabase");
        if (string.IsNullOrWhiteSpace(connection))
            throw new InvalidOperationException(
                "ConnectionStrings:Supabase is not configured. Use `dotnet user-secrets` or the " +
                "ConnectionStrings__Supabase environment variable. Never commit it.");

        services.AddDbContext<AppDbContext>(options => options.UseNpgsql(connection));
        return services;
    }
}
