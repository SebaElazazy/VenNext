namespace VenNext.Domain.Common;

/// <summary>Base class for entities with a Guid key (UUIDv7, time-ordered) and audit timestamps (UTC).</summary>
public abstract class BaseEntity
{
    public Guid Id { get; set; } = Guid.CreateVersion7();
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }
}
