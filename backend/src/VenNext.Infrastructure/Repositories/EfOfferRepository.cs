using Microsoft.EntityFrameworkCore;
using VenNext.Application.Interfaces.Repositories;
using VenNext.Domain.Entities;

namespace VenNext.Infrastructure.Repositories;

public class EfOfferRepository : EfRepository<Offer, Guid>, IOfferRepository
{
    public EfOfferRepository(Persistence.AppDbContext context) : base(context) { }

    public override async Task<Offer?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        return await Context.Offers
            .Include(o => o.Versions)
            .Include(o => o.Startup).ThenInclude(s => s.Owner)
            .Include(o => o.Investor)
            .Include(o => o.Deal)
            .FirstOrDefaultAsync(o => o.Id == id, ct);
    }

    public async Task<Offer?> GetWithVersionsAsync(Guid id, CancellationToken ct = default)
    {
        return await Context.Offers
            .Include(o => o.Versions)
            .Include(o => o.Startup).ThenInclude(s => s.Owner)
            .Include(o => o.Investor)
            .Include(o => o.Deal)
            .FirstOrDefaultAsync(o => o.Id == id, ct);
    }

    public async Task<ICollection<Offer>> ByStartupAsync(Guid startupId, CancellationToken ct = default)
    {
        return await Context.Offers
            .Include(o => o.Versions)
            .Include(o => o.Startup)
            .Include(o => o.Investor)
            .Where(o => o.StartupId == startupId)
            .ToListAsync(ct);
    }

    public async Task<ICollection<Offer>> ByInvestorAsync(Guid investorId, CancellationToken ct = default)
    {
        return await Context.Offers
            .Include(o => o.Versions)
            .Include(o => o.Startup)
            .Include(o => o.Investor)
            .Where(o => o.InvestorId == investorId)
            .ToListAsync(ct);
    }

    public async Task<ICollection<Offer>> ListWithDetailsAsync(CancellationToken ct = default)
    {
        return await Context.Offers
            .Include(o => o.Versions)
            .Include(o => o.Startup)
            .Include(o => o.Investor)
            .ToListAsync(ct);
    }
}
