namespace VenNext.Domain.Enums;

/// <summary>Value an investor brings beyond capital, stored as a bit set.</summary>
[Flags]
public enum ValueAdded
{
    None = 0,
    Mentorship = 1,
    IndustryKnowledge = 2,
    BusinessConnections = 4,
    MarketingExpertise = 8,
    TechnicalExpertise = 16,
    ManagementExperience = 32,
    CustomerAccess = 64,
    SupplierAccess = 128
}
