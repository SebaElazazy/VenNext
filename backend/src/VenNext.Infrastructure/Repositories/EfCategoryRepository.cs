using Microsoft.EntityFrameworkCore;
using VenNext.Application.Interfaces.Repositories;
using VenNext.Domain.Entities;

namespace VenNext.Infrastructure.Repositories;

public class EfCategoryRepository : ICategoryRepository
{
    private readonly Persistence.AppDbContext _context;

    public EfCategoryRepository(Persistence.AppDbContext context)
    {
        _context = context;
    }

    public async Task<ICollection<Category>> GetAllAsync(CancellationToken ct = default)
    {
        return await _context.Categories.OrderBy(c => c.Name).ToListAsync(ct);
    }

    public async Task<Category?> GetByIdAsync(int id, CancellationToken ct = default)
    {
        return await _context.Categories.FirstOrDefaultAsync(c => c.Id == id, ct);
    }

    public async Task AddAsync(Category category, CancellationToken ct = default)
    {
        await _context.Categories.AddAsync(category, ct);
    }

    public void Remove(Category category)
    {
        _context.Categories.Remove(category);
    }

    public async Task<int> SaveChangesAsync(CancellationToken ct = default)
    {
        return await _context.SaveChangesAsync(ct);
    }
}
