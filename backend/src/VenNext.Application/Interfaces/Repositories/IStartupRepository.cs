using VenNext.Domain.Entities;
using VenNext.Domain.Enums;

namespace VenNext.Application.Interfaces.Repositories;

public interface IStartupRepository : IRepository<Startup, Guid>
{
    Task<Startup?> GetWithDetailsAsync(Guid id, CancellationToken ct = default);
    Task<ICollection<Startup>> ListOwnedByAsync(Guid ownerId, CancellationToken ct = default);
    Task<ICollection<Startup>> ListForAdminReviewAsync(CancellationToken ct = default);
    Task RecordInvestorViewAsync(Guid startupId, Guid investorId, DateOnly viewedOn, CancellationToken ct = default);
    Task<ICollection<StartupView>> GetInvestorViewsForStartupAsync(
        Guid startupId,
        DateOnly from,
        DateOnly through,
        CancellationToken ct = default);
    Task<ICollection<Startup>> ListForListingAsync(
        StartupStatus? status,
        int? categoryId,
        int? countryId,
        string? stage,
        bool publishedOnly,
        CancellationToken ct = default);
}
