using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using Microsoft.Extensions.Configuration;

namespace VenNext.Infrastructure.Persistence;

/// <summary>
/// Used only by `dotnet ef` at design time. The explicit VENNEXT_CONNECTION environment variable takes
/// precedence; otherwise the shared ConnectionStrings:Supabase user secret or environment variable is used.
/// </summary>
public class AppDbContextFactory : IDesignTimeDbContextFactory<AppDbContext>
{
    public AppDbContext CreateDbContext(string[] args)
    {
        var configuration = new ConfigurationBuilder()
            .AddUserSecrets<AppDbContextFactory>(optional: true)
            .AddEnvironmentVariables()
            .Build();

        var connection = Environment.GetEnvironmentVariable("VENNEXT_CONNECTION")
                         ?? configuration.GetConnectionString("Supabase");

        if (string.IsNullOrWhiteSpace(connection))
        {
            throw new InvalidOperationException(
                "Database connection is not configured. Set ConnectionStrings:Supabase with dotnet user-secrets " +
                "or ConnectionStrings__Supabase, or set VENNEXT_CONNECTION for EF commands.");
        }

        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseNpgsql(connection)
            .Options;

        return new AppDbContext(options);
    }
}
