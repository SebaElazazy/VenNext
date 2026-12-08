using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using VenNext.Application.DTOs;
using VenNext.Application.Interfaces.Services;

namespace VenNext.Api.Controllers;

/// <summary>Notifications for the current user.</summary>
[ApiController]
[Route("api/v1/[controller]")]
[Authorize]
public class NotificationsController : ControllerBase
{
    private readonly INotificationService _notificationService;

    public NotificationsController(INotificationService notificationService)
    {
        _notificationService = notificationService;
    }

    private Guid CurrentUserId => Guid.Parse(User.FindFirst("sub")?.Value ?? Guid.Empty.ToString());

    /// <summary>List the current user's notifications.</summary>
    [HttpGet]
    public async Task<ActionResult<ICollection<NotificationDto>>> List(CancellationToken ct = default)
    {
        var notifications = await _notificationService.GetNotificationsAsync(CurrentUserId, ct);
        return Ok(notifications);
    }

    /// <summary>Mark a notification as read.</summary>
    [HttpPost("{notificationId:guid}/read")]
    public async Task<ActionResult> MarkRead(Guid notificationId, CancellationToken ct = default)
    {
        try
        {
            await _notificationService.MarkReadAsync(CurrentUserId, notificationId, ct);
            return NoContent();
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }

    /// <summary>Mark all notifications as read.</summary>
    [HttpPost("read-all")]
    public async Task<ActionResult> MarkAllRead(CancellationToken ct = default)
    {
        await _notificationService.MarkAllReadAsync(CurrentUserId, ct);
        return NoContent();
    }

    /// <summary>Get the unread notification count.</summary>
    [HttpGet("unread-count")]
    public async Task<ActionResult<NotificationCountDto>> UnreadCount(CancellationToken ct = default)
    {
        var count = await _notificationService.UnreadCountAsync(CurrentUserId, ct);
        return Ok(count);
    }
}
