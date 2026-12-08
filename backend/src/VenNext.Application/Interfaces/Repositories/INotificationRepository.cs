using VenNext.Domain.Entities;

namespace VenNext.Application.Interfaces.Repositories;

public interface INotificationRepository : IRepository<Notification, Guid>
{
    Task<ICollection<Notification>> GetForUserAsync(Guid userId, CancellationToken ct = default);
}
