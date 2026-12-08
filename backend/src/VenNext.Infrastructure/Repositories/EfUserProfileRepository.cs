using Microsoft.EntityFrameworkCore;
using VenNext.Application.Interfaces.Repositories;
using VenNext.Domain.Entities;

namespace VenNext.Infrastructure.Repositories;

public class EfUserProfileRepository : EfRepository<UserProfile, Guid>, IUserProfileRepository
{
    public EfUserProfileRepository(Persistence.AppDbContext context) : base(context) { }

    public override async Task<UserProfile?> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        return await Context.UserProfiles
            .Include(u => u.InvestorProfile).ThenInclude(p => p.Industries).ThenInclude(i => i.Category)
            .Include(u => u.InvestorProfile).ThenInclude(p => p.Geographies).ThenInclude(g => g.Country)
            .Include(u => u.InvestorProfile).ThenInclude(p => p.Investments)
            .Include(u => u.Country)
            .FirstOrDefaultAsync(u => u.Id == id, ct);
    }

    public async Task<UserProfile?> GetWithInvestorProfileAsync(Guid id, CancellationToken ct = default)
    {
        return await GetByIdAsync(id, ct);
    }

    public async Task<UserProfile?> GetByEmailAsync(string email, CancellationToken ct = default)
    {
        return await Context.UserProfiles
            .FirstOrDefaultAsync(u => u.Email == email, ct);
    }

    public async Task<bool> EmailExistsAsync(string email, Guid? excludeUserId = null, CancellationToken ct = default)
    {
        var query = Context.UserProfiles.Where(u => u.Email == email);
        if (excludeUserId is not null)
            query = query.Where(u => u.Id != excludeUserId.Value);
        return await query.AnyAsync(ct);
    }

    public async Task AddFileAssetAsync(FileAsset asset, CancellationToken ct = default)
    {
        await Context.FileAssets.AddAsync(asset, ct);
    }

    public Task<FileAsset?> GetFileAssetByIdAsync(Guid id, CancellationToken ct = default)
    {
        return Context.FileAssets.FirstOrDefaultAsync(asset => asset.Id == id, ct);
    }
}
