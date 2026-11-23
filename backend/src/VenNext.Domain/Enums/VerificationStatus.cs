namespace VenNext.Domain.Enums;

/// <summary>Status of one verification check.</summary>
public enum VerificationStatus
{
    NotSubmitted,
    Pending,
    Verified,
    Rejected,
    RequiresChanges
}
