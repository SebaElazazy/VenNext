using Microsoft.EntityFrameworkCore;
using VenNext.Application.Interfaces.Repositories;
using VenNext.Domain.Entities;

namespace VenNext.Infrastructure.Repositories;

public class EfReportRepository : EfRepository<Report, Guid>, IReportRepository
{
    public EfReportRepository(Persistence.AppDbContext context) : base(context) { }

    public async Task<ICollection<Report>> GetAllAsync(CancellationToken ct = default)
    {
        return await Context.Reports.OrderByDescending(r => r.CreatedAt).ToListAsync(ct);
    }
}
