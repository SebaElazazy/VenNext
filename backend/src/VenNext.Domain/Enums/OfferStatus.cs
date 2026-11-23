namespace VenNext.Domain.Enums;

/// <summary>Offer lifecycle. ChangesRequested is added on top of the BRD list because the frontend shows it.</summary>
public enum OfferStatus
{
    Pending,
    UnderNegotiation,
    ChangesRequested,
    Accepted,
    Rejected,
    Withdrawn,
    Expired
}
