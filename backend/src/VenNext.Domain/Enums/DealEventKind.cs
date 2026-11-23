namespace VenNext.Domain.Enums;

/// <summary>Kinds of timeline events in a Deal Room.</summary>
public enum DealEventKind
{
    OfferSent,
    OfferCountered,
    ChangesRequested,
    OfferAccepted,
    OfferRejected,
    OfferWithdrawn,
    OfferExpired,
    MeetingRequested,
    MeetingConfirmed,
    FileShared,
    Note
}
