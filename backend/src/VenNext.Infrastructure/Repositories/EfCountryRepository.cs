using Microsoft.EntityFrameworkCore;
using VenNext.Application.Interfaces.Repositories;
using VenNext.Domain.Entities;

namespace VenNext.Infrastructure.Repositories;

public class EfCountryRepository : ICountryRepository
{
    private readonly Persistence.AppDbContext _context;

    public EfCountryRepository(Persistence.AppDbContext context)
    {
        _context = context;
    }

    public async Task<ICollection<Country>> GetAllAsync(CancellationToken ct = default)
    {
        return await _context.Countries.Where(c => c.IsActive).OrderBy(c => c.Name).ToListAsync(ct);
    }

    public async Task<Country?> GetByIdAsync(int id, CancellationToken ct = default)
    {
        return await _context.Countries.FirstOrDefaultAsync(c => c.Id == id, ct);
    }
}
