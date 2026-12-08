using VenNext.Domain.Entities;

namespace VenNext.Application.Interfaces.Repositories;

public interface IOfferRepository : IRepository<Offer, Guid>
{
    Task<Offer?> GetWithVersionsAsync(Guid id, CancellationToken ct = default);
    Task<ICollection<Offer>> ByStartupAsync(Guid startupId, CancellationToken ct = default);
    Task<ICollection<Offer>> ByInvestorAsync(Guid investorId, CancellationToken ct = default);
    Task<ICollection<Offer>> ListWithDetailsAsync(CancellationToken ct = default);
}
