using VenNext.Domain.Common;
using VenNext.Domain.Enums;

namespace VenNext.Domain.Entities;

/// <summary>
/// Application profile of a Supabase Auth user.
/// <see cref="BaseEntity.Id"/> MUST be set to the Supabase auth user id (the JWT "sub" claim).
/// Passwords, email verification and sessions live in Supabase Auth, not here.
/// </summary>
public class UserProfile : BaseEntity
{
    public string Email { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string Organization { get; set; } = string.Empty;
    public int? CountryId { get; set; }
    public Country? Country { get; set; }
    public string TimeZone { get; set; } = "UTC";
    public UserRole Role { get; set; }
    public bool IsSuspended { get; set; }
    public NotificationPreferences Notifications { get; set; } = new();
    public InvestorProfile? InvestorProfile { get; set; }
    public ICollection<Startup> Startups { get; set; } = new List<Startup>();
}

/// <summary>The five switches on the Settings page. Stored as columns of the UserProfiles table.</summary>
public class NotificationPreferences
{
    public bool Offers { get; set; } = true;
    public bool Updates { get; set; } = true;
    public bool Meetings { get; set; } = true;
    public bool Messages { get; set; } = true;
    public bool Digest { get; set; }
}

/// <summary>Metadata of a file kept in Supabase Storage. The bytes are never in the database.</summary>
public class FileAsset : BaseEntity
{
    public Guid OwnerId { get; set; }
    public string Bucket { get; set; } = string.Empty;
    public string Path { get; set; } = string.Empty;
    public string OriginalName { get; set; } = string.Empty;
    public string ContentType { get; set; } = string.Empty;
    public long SizeBytes { get; set; }
}
