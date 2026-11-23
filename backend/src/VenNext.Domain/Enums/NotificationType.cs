namespace VenNext.Domain.Enums;

/// <summary>Notification kinds from BRD 7.12.</summary>
public enum NotificationType
{
    StartupApproved,
    StartupRejected,
    StartupChangesRequested,
    VerificationChanged,
    OfferReceived,
    OfferUpdated,
    OfferAccepted,
    OfferRejected,
    OfferExpired,
    NewMessage,
    MeetingRequested,
    MeetingConfirmed,
    MeetingReminder,
    StartupUpdated,
    MatchFound
}
