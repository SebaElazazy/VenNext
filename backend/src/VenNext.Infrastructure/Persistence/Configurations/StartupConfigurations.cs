using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using VenNext.Domain.Entities;

namespace VenNext.Infrastructure.Persistence.Configurations;

public class StartupConfiguration : IEntityTypeConfiguration<Startup>
{
    public void Configure(EntityTypeBuilder<Startup> b)
    {
        b.ToTable("Startups");

        // Public code from a sequence, e.g. VN-1000. The property has no value on insert, so the default applies.
        b.Property(x => x.Code).HasMaxLength(20)
            .HasDefaultValueSql("'VN-' || nextval('startup_code_seq')::text")
            .ValueGeneratedOnAdd();
        b.HasIndex(x => x.Code).IsUnique();

        b.Property(x => x.RowVersion).IsRowVersion();

        b.Property(x => x.Status).HasConversion<string>().HasMaxLength(30);
        b.Property(x => x.Stage).HasConversion<string>().HasMaxLength(20);
        b.Property(x => x.CurrentStatus).HasConversion<string>().HasMaxLength(40);

        b.Property(x => x.Name).HasMaxLength(200);
        b.Property(x => x.City).HasMaxLength(100);
        b.Property(x => x.Website).HasMaxLength(300);
        b.Property(x => x.Tagline).HasMaxLength(200);
        b.Property(x => x.Description).HasMaxLength(600);
        b.Property(x => x.ReviewNote).HasMaxLength(2000);
        b.Property(x => x.GrowthPercent).HasPrecision(9, 2);

        // Wizard steps 4 to 7: columns of this table, prefixed with the property name (Canvas_Partners...).
        b.ComplexProperty(x => x.Canvas);
        b.ComplexProperty(x => x.Plan);
        b.ComplexProperty(x => x.Financials, f =>
        {
            f.Property(p => p.RevenueToDate).HasPrecision(18, 2);
            f.Property(p => p.MonthlyRevenue).HasPrecision(18, 2);
            f.Property(p => p.AnnualRevenue).HasPrecision(18, 2);
            f.Property(p => p.MonthlyExpenses).HasPrecision(18, 2);
            f.Property(p => p.MonthlyNet).HasPrecision(18, 2);
            f.Property(p => p.ExpectedRevenue).HasPrecision(18, 2);
            f.Property(p => p.ExpectedExpenses).HasPrecision(18, 2);
            f.Property(p => p.ExpectedGrowthPercent).HasPrecision(9, 2);
            f.Property(p => p.ExpectedProfit).HasPrecision(18, 2);
        });
        b.ComplexProperty(x => x.Terms, t =>
        {
            t.Property(p => p.RequiredAmount).HasPrecision(18, 2);
            t.Property(p => p.MinTicket).HasPrecision(18, 2);
            t.Property(p => p.MaxTicket).HasPrecision(18, 2);
            t.Property(p => p.EquityPercent).HasPrecision(5, 2);
            t.Property(p => p.LastRoundValuation).HasPrecision(18, 2);
            t.Property(p => p.ReturnCapMultiple).HasPrecision(6, 2);
            t.Property(p => p.PreferredInvestorType).HasConversion<string>().HasMaxLength(20);
            t.Property(p => p.Partnership).HasConversion<string>().HasMaxLength(30);
            // PreferredExpertise is a [Flags] enum stored as an integer.
        });

        b.HasOne(x => x.Owner).WithMany(u => u.Startups).HasForeignKey(x => x.OwnerId).OnDelete(DeleteBehavior.Restrict);
        b.HasOne(x => x.Category).WithMany().HasForeignKey(x => x.CategoryId).OnDelete(DeleteBehavior.Restrict);
        b.HasOne(x => x.Country).WithMany().HasForeignKey(x => x.CountryId).OnDelete(DeleteBehavior.Restrict);
        b.HasOne<FileAsset>().WithMany().HasForeignKey(x => x.LogoFileId).OnDelete(DeleteBehavior.SetNull);

        // Browse and search
        b.HasIndex(x => new { x.Status, x.CategoryId, x.CountryId, x.Stage });
        b.HasIndex(x => new { x.Status, x.PublishedAt });
        b.HasIndex(x => x.OwnerId);
    }
}

public class StartupTeamMemberConfiguration : IEntityTypeConfiguration<StartupTeamMember>
{
    public void Configure(EntityTypeBuilder<StartupTeamMember> b)
    {
        b.ToTable("StartupTeamMembers");
        b.Property(x => x.Name).HasMaxLength(200);
        b.Property(x => x.Role).HasMaxLength(200);
        b.Property(x => x.Experience).HasMaxLength(2000);
        b.HasOne(x => x.Startup).WithMany(s => s.TeamMembers)
            .HasForeignKey(x => x.StartupId).OnDelete(DeleteBehavior.Cascade);
    }
}

public class StartupDocumentConfiguration : IEntityTypeConfiguration<StartupDocument>
{
    public void Configure(EntityTypeBuilder<StartupDocument> b)
    {
        b.ToTable("StartupDocuments");
        b.Property(x => x.Purpose).HasConversion<string>().HasMaxLength(20);
        b.Property(x => x.Access).HasConversion<string>().HasMaxLength(30);
        b.Property(x => x.VerificationType).HasConversion<string>().HasMaxLength(20);
        b.HasOne(x => x.Startup).WithMany(s => s.Documents)
            .HasForeignKey(x => x.StartupId).OnDelete(DeleteBehavior.Cascade);
        b.HasOne(x => x.File).WithMany().HasForeignKey(x => x.FileId).OnDelete(DeleteBehavior.Restrict);
    }
}

public class VerificationCheckConfiguration : IEntityTypeConfiguration<VerificationCheck>
{
    public void Configure(EntityTypeBuilder<VerificationCheck> b)
    {
        b.ToTable("VerificationChecks");
        b.Property(x => x.Type).HasConversion<string>().HasMaxLength(20);
        b.Property(x => x.Status).HasConversion<string>().HasMaxLength(20);
        b.Property(x => x.ReviewerNote).HasMaxLength(2000);
        b.HasIndex(x => new { x.StartupId, x.Type }).IsUnique();
        b.HasOne(x => x.Startup).WithMany(s => s.VerificationChecks)
            .HasForeignKey(x => x.StartupId).OnDelete(DeleteBehavior.Cascade);
        b.HasOne<UserProfile>().WithMany().HasForeignKey(x => x.ReviewedById).OnDelete(DeleteBehavior.Restrict);
    }
}

public class StartupFundAllocationConfiguration : IEntityTypeConfiguration<StartupFundAllocation>
{
    public void Configure(EntityTypeBuilder<StartupFundAllocation> b)
    {
        b.ToTable("StartupFundAllocations");
        b.Property(x => x.Label).HasMaxLength(100);
        b.Property(x => x.Color).HasMaxLength(50);
        b.Property(x => x.Percentage).HasPrecision(5, 2);
        b.HasIndex(x => new { x.StartupId, x.SortOrder });
        b.HasOne(x => x.Startup).WithMany(s => s.FundAllocations)
            .HasForeignKey(x => x.StartupId).OnDelete(DeleteBehavior.Cascade);
    }
}

public class StartupMonthlyRevenueConfiguration : IEntityTypeConfiguration<StartupMonthlyRevenue>
{
    public void Configure(EntityTypeBuilder<StartupMonthlyRevenue> b)
    {
        b.ToTable("StartupMonthlyRevenues");
        b.Property(x => x.Amount).HasPrecision(18, 2);
        b.Property(x => x.MonthLabel).HasMaxLength(50);
        b.HasIndex(x => new { x.StartupId, x.SortOrder });
        b.HasOne(x => x.Startup).WithMany(s => s.MonthlyRevenues)
            .HasForeignKey(x => x.StartupId).OnDelete(DeleteBehavior.Cascade);
    }
}

public class StartupViewConfiguration : IEntityTypeConfiguration<StartupView>
{
    public void Configure(EntityTypeBuilder<StartupView> b)
    {
        b.ToTable("StartupViews");
        // One view per investor per startup per day.
        b.HasIndex(x => new { x.StartupId, x.InvestorId, x.ViewedOn }).IsUnique();
        b.HasIndex(x => new { x.StartupId, x.ViewedOn });
        b.HasOne<Startup>().WithMany().HasForeignKey(x => x.StartupId).OnDelete(DeleteBehavior.Cascade);
        b.HasOne<UserProfile>().WithMany().HasForeignKey(x => x.InvestorId).OnDelete(DeleteBehavior.Cascade);
    }
}

public class FavoriteConfiguration : IEntityTypeConfiguration<Favorite>
{
    public void Configure(EntityTypeBuilder<Favorite> b)
    {
        b.ToTable("Favorites");
        b.HasKey(x => new { x.InvestorId, x.StartupId });
        b.HasOne<UserProfile>().WithMany().HasForeignKey(x => x.InvestorId).OnDelete(DeleteBehavior.Cascade);
        b.HasOne(x => x.Startup).WithMany().HasForeignKey(x => x.StartupId).OnDelete(DeleteBehavior.Cascade);
    }
}
