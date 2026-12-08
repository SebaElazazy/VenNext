using Microsoft.EntityFrameworkCore;
using VenNext.Application.Interfaces.Repositories;
using VenNext.Domain.Common;

namespace VenNext.Infrastructure.Repositories;

/// <summary>Generic EF Core repository. All repositories share the scoped <see cref="Persistence.AppDbContext"/>,
/// so a single <see cref="SaveChangesAsync"/> call persists changes across any repository.</summary>
public abstract class EfRepository<T, TKey> : IRepository<T, TKey> where T : BaseEntity
{
    protected readonly Persistence.AppDbContext Context;
    protected DbSet<T> DbSet => Context.Set<T>();

    protected EfRepository(Persistence.AppDbContext context)
    {
        Context = context;
    }

    public virtual async Task<T?> GetByIdAsync(TKey id, CancellationToken ct = default)
    {
        return await DbSet.FindAsync(new object?[] { id }, ct);
    }

    public virtual async Task<ICollection<T>> ListAsync(CancellationToken ct = default)
    {
        return await DbSet.ToListAsync(ct);
    }

    public virtual async Task AddAsync(T entity, CancellationToken ct = default)
    {
        await DbSet.AddAsync(entity, ct);
    }

    public virtual void Remove(T entity)
    {
        DbSet.Remove(entity);
    }

    public virtual async Task<int> SaveChangesAsync(CancellationToken ct = default)
    {
        return await Context.SaveChangesAsync(ct);
    }
}
