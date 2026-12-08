using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using VenNext.Infrastructure;
using VenNext.Infrastructure.Persistence;
using Xunit;

namespace VenNext.Application.Tests.Infrastructure;

public class RuntimeDatabaseRoleTests
{
    [Theory]
    [InlineData("postgres")]
    [InlineData("vennext_api.puwycgppeycyxpfrvnln")]
    public void AddInfrastructureRegistersConfiguredDatabaseConnection(string username)
    {
        var services = new ServiceCollection();
        var configuration = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["ConnectionStrings:Supabase"] =
                    $"Host=localhost;Database=postgres;Username={username};Password=not-a-secret"
            })
            .Build();

        services.AddInfrastructure(configuration);

        Assert.Contains(services, service => service.ServiceType == typeof(AppDbContext));
    }

    [Fact]
    public void AddInfrastructureRequiresDatabaseConnection()
    {
        var services = new ServiceCollection();
        var configuration = new ConfigurationBuilder().Build();

        var exception = Assert.Throws<InvalidOperationException>(
            () => services.AddInfrastructure(configuration));

        Assert.Contains("ConnectionStrings:Supabase", exception.Message);
    }
}
