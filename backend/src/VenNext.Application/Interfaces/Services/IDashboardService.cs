using VenNext.Application.DTOs;

namespace VenNext.Application.Interfaces.Services;

public interface IDashboardService
{
    Task<FounderDashboardDto> FounderDashboardAsync(Guid userId, CancellationToken ct = default);
    Task<InvestorDashboardDto> InvestorDashboardAsync(Guid userId, CancellationToken ct = default);
    Task<AdminDashboardDto> AdminConsoleAsync(CancellationToken ct = default);
}
