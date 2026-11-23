namespace VenNext.Domain.Enums;

/// <summary>Publication lifecycle of a startup profile. Only Published startups are visible to investors (FR-014).</summary>
public enum StartupStatus
{
    Draft,
    InReview,
    ChangesRequested,
    Rejected,
    Published
}
