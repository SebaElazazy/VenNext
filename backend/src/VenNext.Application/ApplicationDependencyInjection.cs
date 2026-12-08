using Microsoft.Extensions.DependencyInjection;
using VenNext.Application.Interfaces.Services;
using VenNext.Application.Services;

namespace VenNext.Application;

/// <summary>Registers all application services (use cases). Repository implementations are registered in VenNext.Infrastructure.</summary>
public static class ApplicationDependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddScoped<IStartupService, StartupService>();
        services.AddScoped<IFavoriteService, FavoriteService>();
        services.AddScoped<IOfferService, OfferService>();
        services.AddScoped<IDealService, DealService>();
        services.AddScoped<IProfileService, ProfileService>();
        services.AddScoped<IReferenceDataService, ReferenceDataService>();
        services.AddScoped<INotificationService, NotificationService>();
        services.AddScoped<IDashboardService, DashboardService>();
        services.AddScoped<IAdminService, AdminService>();
        return services;
    }
}
