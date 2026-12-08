using Microsoft.EntityFrameworkCore;
using VenNext.Application.Interfaces.Repositories;
using VenNext.Domain.Entities;

namespace VenNext.Infrastructure.Repositories;

public class EfDealRepository : EfRepository<Deal, Guid>, IDealRepository
{
    public EfDealRepository(Persistence.AppDbContext context) : base(context) { }

    public override async Task<Deal?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        return await Context.Deals
            .Include(d => d.Startup)
            .Include(d => d.Investor)
            .Include(d => d.Offers).ThenInclude(o => o.Startup).ThenInclude(s => s.Owner)
            .Include(d => d.Offers).ThenInclude(o => o.Investor)
            .Include(d => d.Offers).ThenInclude(o => o.Versions)
            .Include(d => d.Messages)
            .Include(d => d.Events)
            .Include(d => d.Files).ThenInclude(f => f.File)
            .Include(d => d.Meetings).ThenInclude(m => m.Slots)
            .FirstOrDefaultAsync(d => d.Id == id, ct);
    }

    public async Task<Deal?> GetDealRoomAsync(Guid id, CancellationToken ct = default)
    {
        return await GetByIdAsync(id, ct);
    }

    public async Task<Deal?> GetOrCreateAsync(Guid startupId, Guid investorId, CancellationToken ct = default)
    {
        var existing = await Context.Deals
            .Include(d => d.Startup)
            .Include(d => d.Investor)
            .FirstOrDefaultAsync(d => d.StartupId == startupId && d.InvestorId == investorId, ct);

        if (existing is not null)
            return existing;

        var deal = new Deal { StartupId = startupId, InvestorId = investorId };
        await DbSet.AddAsync(deal, ct);
        await Context.SaveChangesAsync(ct);
        return deal;
    }

    public async Task<ICollection<Deal>> ListForUserAsync(Guid userId, CancellationToken ct = default)
    {
        return await Context.Deals
            .Where(d => d.Startup.OwnerId == userId || d.InvestorId == userId)
            .OrderByDescending(d => d.UpdatedAt)
            .ToListAsync(ct);
    }

    public async Task<Meeting?> GetMeetingAsync(Guid meetingId, CancellationToken ct = default)
    {
        return await Context.Meetings
            .Include(m => m.Slots)
            .Include(m => m.Deal).ThenInclude(d => d.Startup)
            .FirstOrDefaultAsync(m => m.Id == meetingId, ct);
    }
}
