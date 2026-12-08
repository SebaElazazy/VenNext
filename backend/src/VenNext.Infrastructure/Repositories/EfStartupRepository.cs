using Microsoft.EntityFrameworkCore;
using Npgsql;
using VenNext.Application.Interfaces.Repositories;
using VenNext.Domain.Entities;
using VenNext.Domain.Enums;

namespace VenNext.Infrastructure.Repositories;

public class EfStartupRepository : EfRepository<Startup, Guid>, IStartupRepository
{
    public EfStartupRepository(Persistence.AppDbContext context) : base(context) { }

    public override async Task<Startup?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        return await Context.Startups
            .Include(s => s.Owner)
            .Include(s => s.Category)
            .Include(s => s.Country)
            .Include(s => s.TeamMembers)
            .Include(s => s.Documents).ThenInclude(document => document.File)
            .FirstOrDefaultAsync(s => s.Id == id, ct);
    }

    public async Task<Startup?> GetWithDetailsAsync(Guid id, CancellationToken ct = default)
    {
        return await Context.Startups
            .Include(s => s.Owner)
            .Include(s => s.Category)
            .Include(s => s.Country)
            .Include(s => s.VerificationChecks)
            .Include(s => s.TeamMembers)
            .Include(s => s.Documents).ThenInclude(d => d.File)
            .FirstOrDefaultAsync(s => s.Id == id, ct);
    }

    public async Task<ICollection<Startup>> ListForListingAsync(
        StartupStatus? status,
        int? categoryId,
        int? countryId,
        string? stage,
        bool publishedOnly,
        CancellationToken ct = default)
    {
        var query = Context.Startups
            .Include(s => s.Category)
            .Include(s => s.Country)
            .AsQueryable();

        if (status is not null)
            query = query.Where(s => s.Status == status);
        if (categoryId is not null)
            query = query.Where(s => s.CategoryId == categoryId);
        if (countryId is not null)
            query = query.Where(s => s.CountryId == countryId);
        if (!string.IsNullOrWhiteSpace(stage) && Enum.TryParse<Stage>(stage, out var parsedStage))
            query = query.Where(s => s.Stage == parsedStage);
        if (publishedOnly)
            query = query.Where(s => s.Status == StartupStatus.Published);

        return await query.ToListAsync(ct);
    }

    public async Task<ICollection<Startup>> ListForAdminReviewAsync(CancellationToken ct = default)
    {
        return await Context.Startups
            .Include(s => s.Owner)
            .Include(s => s.Category)
            .Include(s => s.Country)
            .Include(s => s.VerificationChecks)
            .Where(s => s.Status == StartupStatus.InReview)
            .ToListAsync(ct);
    }

    public async Task<ICollection<Startup>> ListOwnedByAsync(Guid ownerId, CancellationToken ct = default)
    {
        return await Context.Startups
            .Include(s => s.Owner)
            .Include(s => s.Category)
            .Include(s => s.Country)
            .Include(s => s.TeamMembers)
            .Include(s => s.Documents).ThenInclude(document => document.File)
            .Include(s => s.VerificationChecks)
            .Where(s => s.OwnerId == ownerId)
            .OrderByDescending(s => s.UpdatedAt)
            .ToListAsync(ct);
    }

    public async Task RecordInvestorViewAsync(
        Guid startupId,
        Guid investorId,
        DateOnly viewedOn,
        CancellationToken ct = default)
    {
        if (await Context.StartupViews.AnyAsync(view =>
            view.StartupId == startupId &&
            view.InvestorId == investorId &&
            view.ViewedOn == viewedOn, ct))
            return;

        await Context.StartupViews.AddAsync(new StartupView
        {
            StartupId = startupId,
            InvestorId = investorId,
            ViewedOn = viewedOn,
        }, ct);

        try
        {
            await Context.SaveChangesAsync(ct);
        }
        catch (DbUpdateException error) when (
            error.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation })
        {
        }
    }

    public async Task<ICollection<StartupView>> GetInvestorViewsForStartupAsync(
        Guid startupId,
        DateOnly from,
        DateOnly through,
        CancellationToken ct = default) =>
        await Context.StartupViews
            .Where(view => view.StartupId == startupId && view.ViewedOn >= from && view.ViewedOn <= through)
            .ToListAsync(ct);
}
