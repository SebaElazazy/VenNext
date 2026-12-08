using VenNext.Domain.Entities;

namespace VenNext.Application.Interfaces.Repositories;

public interface ICategoryRepository
{
    Task<ICollection<Category>> GetAllAsync(CancellationToken ct = default);
    Task<Category?> GetByIdAsync(int id, CancellationToken ct = default);
    Task AddAsync(Category category, CancellationToken ct = default);
    void Remove(Category category);
    Task<int> SaveChangesAsync(CancellationToken ct = default);
}
