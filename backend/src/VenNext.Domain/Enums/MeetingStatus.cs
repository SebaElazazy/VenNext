namespace VenNext.Domain.Enums;

/// <summary>Meeting lifecycle.</summary>
public enum MeetingStatus
{
    Requested,
    SlotsProposed,
    Confirmed,
    Cancelled,
    Completed
}
