namespace VenNext.Domain.Entities;

/// <summary>Country reference data (one list for sign-up, Browse filters and profiles).</summary>
public class Country
{
    public int Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
}

/// <summary>Industry category. Admin-managed (FR-042), so it is data, not an enum.</summary>
public class Category
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
}
