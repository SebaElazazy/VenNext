using VenNext.Domain.Enums;

namespace VenNext.Domain.Entities;

// Value objects stored as columns of the Startups table (EF Core complex types).
// They mirror the wizard steps, so each step can be saved on its own.

/// <summary>Business Model Canvas (wizard step 4).</summary>
public class CanvasSection
{
    public string Partners { get; set; } = string.Empty;
    public string Activities { get; set; } = string.Empty;
    public string Resources { get; set; } = string.Empty;
    public string ValueProposition { get; set; } = string.Empty;
    public string Relationships { get; set; } = string.Empty;
    public string Segments { get; set; } = string.Empty;
    public string Channels { get; set; } = string.Empty;
    public string Costs { get; set; } = string.Empty;
    public string Revenue { get; set; } = string.Empty;
}

/// <summary>Business plan (wizard step 5).</summary>
public class PlanSection
{
    public string Summary { get; set; } = string.Empty;
    public string Market { get; set; } = string.Empty;
    public string Customers { get; set; } = string.Empty;
    public string Competitors { get; set; } = string.Empty;
    public string Marketing { get; set; } = string.Empty;
    public string Operations { get; set; } = string.Empty;
    public string Growth { get; set; } = string.Empty;
}

/// <summary>Financial projection (wizard step 6). All amounts in USD. Nullable until the founder fills them.</summary>
public class FinancialSection
{
    public decimal? RevenueToDate { get; set; }
    public decimal? MonthlyRevenue { get; set; }
    public decimal? AnnualRevenue { get; set; }
    public decimal? MonthlyExpenses { get; set; }
    /// <summary>Monthly profit or loss (can be negative).</summary>
    public decimal? MonthlyNet { get; set; }
    public decimal? ExpectedRevenue { get; set; }
    public decimal? ExpectedExpenses { get; set; }
    public decimal? ExpectedGrowthPercent { get; set; }
    /// <summary>Projected profit (can be negative).</summary>
    public decimal? ExpectedProfit { get; set; }
}

/// <summary>Investment requirements and preferred terms (wizard step 7).</summary>
public class TermsSection
{
    public decimal? RequiredAmount { get; set; }
    public decimal? MinTicket { get; set; }
    public decimal? MaxTicket { get; set; }
    public string Purpose { get; set; } = string.Empty;
    public InvestorType? PreferredInvestorType { get; set; }
    /// <summary>Preferred investor expertise (flags).</summary>
    public ValueAdded PreferredExpertise { get; set; }
    public PartnershipType? Partnership { get; set; }
    /// <summary>Equity percentage when the partnership is Equity.</summary>
    public decimal? EquityPercent { get; set; }
    /// <summary>Duration in months for Revenue share and Temporary partnership.</summary>
    public int? DurationMonths { get; set; }
    public string TermsNote { get; set; } = string.Empty;

    // Needed by the Offer screen but NOT collected by the current wizard (see docs, "Gaps"). Nullable on purpose.
    public decimal? LastRoundValuation { get; set; }
    public decimal? ReturnCapMultiple { get; set; }
}
