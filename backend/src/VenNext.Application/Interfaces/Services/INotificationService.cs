using VenNext.Application.DTOs;

namespace VenNext.Application.Interfaces.Services;

public interface INotificationService
{
    Task<ICollection<NotificationDto>> GetNotificationsAsync(Guid userId, CancellationToken ct = default);
    Task MarkReadAsync(Guid userId, Guid notificationId, CancellationToken ct = default);
    Task MarkAllReadAsync(Guid userId, CancellationToken ct = default);
    Task<NotificationCountDto> UnreadCountAsync(Guid userId, CancellationToken ct = default);
}
