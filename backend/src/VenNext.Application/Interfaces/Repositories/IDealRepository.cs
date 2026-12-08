using VenNext.Domain.Entities;

namespace VenNext.Application.Interfaces.Repositories;

public interface IDealRepository : IRepository<Deal, Guid>
{
    Task<Deal?> GetDealRoomAsync(Guid id, CancellationToken ct = default);
    Task<Deal?> GetOrCreateAsync(Guid startupId, Guid investorId, CancellationToken ct = default);
    Task<ICollection<Deal>> ListForUserAsync(Guid userId, CancellationToken ct = default);
    Task<Meeting?> GetMeetingAsync(Guid meetingId, CancellationToken ct = default);
}
