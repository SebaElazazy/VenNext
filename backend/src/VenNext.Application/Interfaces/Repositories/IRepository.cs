using VenNext.Domain.Common;

namespace VenNext.Application.Interfaces.Repositories;

/// <summary>Generic repository over an aggregate root. All implementations share the scoped <see cref="Infrastructure.Persistence.AppDbContext"/>.</summary>
public interface IRepository<T, in TKey> where T : BaseEntity
{
    Task<T?> GetByIdAsync(TKey id, CancellationToken ct = default);
    Task<ICollection<T>> ListAsync(CancellationToken ct = default);
    Task AddAsync(T entity, CancellationToken ct = default);
    void Remove(T entity);
    Task<int> SaveChangesAsync(CancellationToken ct = default);
}
