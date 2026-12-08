using VenNext.Application.DTOs;
using VenNext.Application.Interfaces.Repositories;
using VenNext.Application.Interfaces.Services;
using VenNext.Domain.Entities;

namespace VenNext.Application.Services;

public class NotificationService(
    INotificationRepository notificationRepository) : INotificationService
{
    public async Task<ICollection<NotificationDto>> GetNotificationsAsync(Guid userId, CancellationToken ct = default)
    {
        var notifications = await notificationRepository.GetForUserAsync(userId, ct);
        return notifications.Select(n => new NotificationDto(
            n.Id, n.Type, n.Text, n.LinkPath, n.IsRead, n.ReadAt, n.CreatedAt)).ToList();
    }

    public async Task MarkReadAsync(Guid userId, Guid notificationId, CancellationToken ct = default)
    {
        var notification = await notificationRepository.GetByIdAsync(notificationId, ct)
            ?? throw new KeyNotFoundException("Notification not found.");

        if (notification.UserId != userId)
            throw new UnauthorizedAccessException("You are not the recipient of this notification.");

        notification.IsRead = true;
        notification.ReadAt = DateTime.UtcNow;

        await notificationRepository.SaveChangesAsync(ct);
    }

    public async Task MarkAllReadAsync(Guid userId, CancellationToken ct = default)
    {
        var notifications = await notificationRepository.GetForUserAsync(userId, ct);
        foreach (var n in notifications.Where(n => !n.IsRead))
        {
            n.IsRead = true;
            n.ReadAt = DateTime.UtcNow;
        }
        await notificationRepository.SaveChangesAsync(ct);
    }

    public async Task<NotificationCountDto> UnreadCountAsync(Guid userId, CancellationToken ct = default)
    {
        var notifications = await notificationRepository.GetForUserAsync(userId, ct);
        return new NotificationCountDto(notifications.Count(n => !n.IsRead));
    }
}
