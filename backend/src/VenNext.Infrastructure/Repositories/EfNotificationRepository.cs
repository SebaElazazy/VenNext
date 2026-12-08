using Microsoft.EntityFrameworkCore;
using VenNext.Application.Interfaces.Repositories;
using VenNext.Domain.Entities;

namespace VenNext.Infrastructure.Repositories;

public class EfNotificationRepository : EfRepository<Notification, Guid>, INotificationRepository
{
    public EfNotificationRepository(Persistence.AppDbContext context) : base(context) { }

    public async Task<ICollection<Notification>> GetForUserAsync(Guid userId, CancellationToken ct = default)
    {
        return await Context.Notifications
            .Where(n => n.UserId == userId)
            .OrderByDescending(n => n.CreatedAt)
            .ToListAsync(ct);
    }
}
