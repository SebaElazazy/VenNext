namespace VenNext.Domain.Enums;

/// <summary>Partnership structure. Flags: a startup or offer holds ONE value, an investor profile holds a SET.</summary>
[Flags]
public enum PartnershipType
{
    None = 0,
    Equity = 1,
    RevenueShare = 2,
    Buyout = 4,
    TemporaryPartnership = 8
}
