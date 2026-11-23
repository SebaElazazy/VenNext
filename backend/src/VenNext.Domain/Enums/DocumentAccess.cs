namespace VenNext.Domain.Enums;

/// <summary>Who may download a startup document (matches the frontend access labels).</summary>
public enum DocumentAccess
{
    Download,
    AfterFirstContact,
    DealRoomOnly
}
