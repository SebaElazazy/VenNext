using VenNext.Domain.Common;
using VenNext.Domain.Enums;

namespace VenNext.Domain.Entities;

/// <summary>Investor profile (BRD 7.4). One per investor user.</summary>
public class InvestorProfile : BaseEntity
{
    public Guid UserId { get; set; }
    public UserProfile User { get; set; } = null!;
    public Guid? PhotoFileId { get; set; }
    public string Background { get; set; } = string.Empty;
    public ExperienceLevel? Experience { get; set; }
    public decimal MinTicket { get; set; }
    public decimal MaxTicket { get; set; }
    /// <summary>Set of preferred stages (flags).</summary>
    public Stage Stages { get; set; }
    /// <summary>Set of preferred partnership types (flags).</summary>
    public PartnershipType Partnerships { get; set; }
    /// <summary>Set of value-added contributions (flags).</summary>
    public ValueAdded ValueAdded { get; set; }
    public string ValueNote { get; set; } = string.Empty;

    public ICollection<InvestorIndustry> Industries { get; set; } = new List<InvestorIndustry>();
    public ICollection<InvestorGeography> Geographies { get; set; } = new List<InvestorGeography>();
    public ICollection<PastInvestment> Investments { get; set; } = new List<PastInvestment>();
}

/// <summary>Link between an investor and an industry, either as expertise or as a preferred industry.</summary>
public class InvestorIndustry
{
    public Guid InvestorProfileId { get; set; }
    public InvestorProfile InvestorProfile { get; set; } = null!;
    public int CategoryId { get; set; }
    public Category Category { get; set; } = null!;
    public IndustryLinkKind Kind { get; set; }
}

/// <summary>Preferred market (country) of an investor.</summary>
public class InvestorGeography
{
    public Guid InvestorProfileId { get; set; }
    public InvestorProfile InvestorProfile { get; set; } = null!;
    public int CountryId { get; set; }
    public Country Country { get; set; } = null!;
}

public class PastInvestment : BaseEntity
{
    public Guid InvestorProfileId { get; set; }
    public InvestorProfile InvestorProfile { get; set; } = null!;
    public string Company { get; set; } = string.Empty;
    public int Year { get; set; }
    /// <summary>Free text as typed in the frontend (for example "$250K").</summary>
    public string Amount { get; set; } = string.Empty;
}
