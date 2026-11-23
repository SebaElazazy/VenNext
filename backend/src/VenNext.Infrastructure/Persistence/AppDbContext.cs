using Microsoft.EntityFrameworkCore;
using VenNext.Domain.Common;
using VenNext.Domain.Entities;

namespace VenNext.Infrastructure.Persistence;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    // Reference
    public DbSet<Country> Countries => Set<Country>();
    public DbSet<Category> Categories => Set<Category>();

    // Users and profiles
    public DbSet<UserProfile> UserProfiles => Set<UserProfile>();
    public DbSet<FileAsset> FileAssets => Set<FileAsset>();
    public DbSet<InvestorProfile> InvestorProfiles => Set<InvestorProfile>();
    public DbSet<InvestorIndustry> InvestorIndustries => Set<InvestorIndustry>();
    public DbSet<InvestorGeography> InvestorGeographies => Set<InvestorGeography>();
    public DbSet<PastInvestment> PastInvestments => Set<PastInvestment>();

    // Startups and trust
    public DbSet<Startup> Startups => Set<Startup>();
    public DbSet<StartupTeamMember> StartupTeamMembers => Set<StartupTeamMember>();
    public DbSet<StartupDocument> StartupDocuments => Set<StartupDocument>();
    public DbSet<VerificationCheck> VerificationChecks => Set<VerificationCheck>();
    public DbSet<StartupFundAllocation> StartupFundAllocations => Set<StartupFundAllocation>();
    public DbSet<StartupMonthlyRevenue> StartupMonthlyRevenues => Set<StartupMonthlyRevenue>();
    public DbSet<StartupView> StartupViews => Set<StartupView>();
    public DbSet<Favorite> Favorites => Set<Favorite>();

    // Offers and deals
    public DbSet<Offer> Offers => Set<Offer>();
    public DbSet<OfferVersion> OfferVersions => Set<OfferVersion>();
    public DbSet<Deal> Deals => Set<Deal>();
    public DbSet<DealMessage> DealMessages => Set<DealMessage>();
    public DbSet<DealEvent> DealEvents => Set<DealEvent>();
    public DbSet<DealFile> DealFiles => Set<DealFile>();
    public DbSet<Meeting> Meetings => Set<Meeting>();
    public DbSet<MeetingSlot> MeetingSlots => Set<MeetingSlot>();

    // Platform
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<Report> Reports => Set<Report>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Sequences behind the public codes: VN-1000, OF-1000, DR-0001
        modelBuilder.HasSequence<int>("startup_code_seq").StartsAt(1000);
        modelBuilder.HasSequence<int>("offer_code_seq").StartsAt(1000);
        modelBuilder.HasSequence<int>("deal_code_seq").StartsAt(1);

        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);
    }

    public override int SaveChanges(bool acceptAllChangesOnSuccess)
    {
        StampUpdatedAt();
        return base.SaveChanges(acceptAllChangesOnSuccess);
    }

    public override Task<int> SaveChangesAsync(bool acceptAllChangesOnSuccess, CancellationToken cancellationToken = default)
    {
        StampUpdatedAt();
        return base.SaveChangesAsync(acceptAllChangesOnSuccess, cancellationToken);
    }

    private void StampUpdatedAt()
    {
        var now = DateTime.UtcNow;
        foreach (var entry in ChangeTracker.Entries<BaseEntity>())
        {
            if (entry.State == EntityState.Modified)
                entry.Entity.UpdatedAt = now;
        }
    }
}
