using VenNext.Domain.Enums;

namespace VenNext.Application.DTOs;

public sealed record NotificationDto(
    Guid Id,
    NotificationType Type,
    string Text,
    string? LinkPath,
    bool IsRead,
    DateTime? ReadAt,
    DateTime CreatedAt);

public sealed record MarkNotificationReadRequest(Guid NotificationId);
public sealed record NotificationCountDto(int UnreadCount);
