using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using VenNext.Application.Interfaces.Repositories;
using VenNext.Domain.Common;
using VenNext.Domain.Entities;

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

        services.AddDbContext<Persistence.AppDbContext>(options => options.UseNpgsql(connection));

        // Repositories (share the scoped AppDbContext registered above)
        services.AddScoped<IStartupRepository, Repositories.EfStartupRepository>();
        services.AddScoped<IFavoriteRepository, Repositories.EfFavoriteRepository>();
        services.AddScoped<IOfferRepository, Repositories.EfOfferRepository>();
        services.AddScoped<IDealRepository, Repositories.EfDealRepository>();
        services.AddScoped<IUserProfileRepository, Repositories.EfUserProfileRepository>();
        services.AddScoped<INotificationRepository, Repositories.EfNotificationRepository>();
        services.AddScoped<ICategoryRepository, Repositories.EfCategoryRepository>();
        services.AddScoped<ICountryRepository, Repositories.EfCountryRepository>();
        services.AddScoped<IReportRepository, Repositories.EfReportRepository>();

        return services;
    }
}
