using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using VenNext.Domain.Entities;
using VenNext.Domain.Enums;

namespace VenNext.Infrastructure.Persistence.Configurations;

public class CountryConfiguration : IEntityTypeConfiguration<Country>
{
    public void Configure(EntityTypeBuilder<Country> b)
    {
        b.ToTable("Countries");
        b.Property(x => x.Code).HasMaxLength(2);
        b.Property(x => x.Name).HasMaxLength(100);
        b.HasIndex(x => x.Code).IsUnique();

        // The nine countries used by the sign-up form. One list for the whole platform.
        b.HasData(
            new Country { Id = 1, Code = "SA", Name = "Saudi Arabia" },
            new Country { Id = 2, Code = "AE", Name = "United Arab Emirates" },
            new Country { Id = 3, Code = "EG", Name = "Egypt" },
            new Country { Id = 4, Code = "JO", Name = "Jordan" },
            new Country { Id = 5, Code = "QA", Name = "Qatar" },
            new Country { Id = 6, Code = "BH", Name = "Bahrain" },
            new Country { Id = 7, Code = "OM", Name = "Oman" },
            new Country { Id = 8, Code = "KW", Name = "Kuwait" },
            new Country { Id = 9, Code = "MA", Name = "Morocco" });
    }
}

public class CategoryConfiguration : IEntityTypeConfiguration<Category>
{
    public void Configure(EntityTypeBuilder<Category> b)
    {
        b.ToTable("Categories");
        b.Property(x => x.Name).HasMaxLength(100);
        b.HasIndex(x => x.Name).IsUnique();

        // The six industries currently used by the frontend.
        b.HasData(
            new Category { Id = 1, Name = "Logistics" },
            new Category { Id = 2, Name = "Health" },
            new Category { Id = 3, Name = "Fintech" },
            new Category { Id = 4, Name = "Energy" },
            new Category { Id = 5, Name = "Education" },
            new Category { Id = 6, Name = "Proptech" });
    }
}

public class UserProfileConfiguration : IEntityTypeConfiguration<UserProfile>
{
    public void Configure(EntityTypeBuilder<UserProfile> b)
    {
        b.ToTable("UserProfiles");

        // The key is the Supabase auth user id, never generated here.
        b.Property(x => x.Id).ValueGeneratedNever();

        b.Property(x => x.Email).HasMaxLength(320);
        b.Property(x => x.FullName).HasMaxLength(200);
        b.Property(x => x.Organization).HasMaxLength(200);
        b.Property(x => x.TimeZone).HasMaxLength(64);
        b.Property(x => x.Role).HasConversion<string>().HasMaxLength(20);
        b.HasIndex(x => x.Email).IsUnique();
        b.HasIndex(x => x.Role);

        b.ComplexProperty(x => x.Notifications);

        b.HasOne(x => x.Country).WithMany().HasForeignKey(x => x.CountryId).OnDelete(DeleteBehavior.Restrict);
    }
}

public class FileAssetConfiguration : IEntityTypeConfiguration<FileAsset>
{
    public void Configure(EntityTypeBuilder<FileAsset> b)
    {
        b.ToTable("FileAssets");
        b.Property(x => x.Bucket).HasMaxLength(100);
        b.Property(x => x.Path).HasMaxLength(500);
        b.Property(x => x.OriginalName).HasMaxLength(255);
        b.Property(x => x.ContentType).HasMaxLength(100);
        b.HasIndex(x => x.OwnerId);
        b.HasOne<UserProfile>().WithMany().HasForeignKey(x => x.OwnerId).OnDelete(DeleteBehavior.Restrict);
    }
}

public class InvestorProfileConfiguration : IEntityTypeConfiguration<InvestorProfile>
{
    public void Configure(EntityTypeBuilder<InvestorProfile> b)
    {
        b.ToTable("InvestorProfiles");
        b.Property(x => x.Background).HasMaxLength(2000);
        b.Property(x => x.ValueNote).HasMaxLength(1000);
        b.Property(x => x.Experience).HasConversion<string>().HasMaxLength(30);
        b.Property(x => x.MinTicket).HasPrecision(18, 2);
        b.Property(x => x.MaxTicket).HasPrecision(18, 2);
        // Stages, Partnerships and ValueAdded are [Flags] enums stored as integers (bit sets).

        b.HasOne(x => x.User).WithOne(u => u.InvestorProfile)
            .HasForeignKey<InvestorProfile>(x => x.UserId).OnDelete(DeleteBehavior.Cascade);
        b.HasOne<FileAsset>().WithMany().HasForeignKey(x => x.PhotoFileId).OnDelete(DeleteBehavior.SetNull);
    }
}

public class InvestorIndustryConfiguration : IEntityTypeConfiguration<InvestorIndustry>
{
    public void Configure(EntityTypeBuilder<InvestorIndustry> b)
    {
        b.ToTable("InvestorIndustries");
        b.HasKey(x => new { x.InvestorProfileId, x.CategoryId, x.Kind });
        b.Property(x => x.Kind).HasConversion<string>().HasMaxLength(20);
        b.HasOne(x => x.InvestorProfile).WithMany(p => p.Industries)
            .HasForeignKey(x => x.InvestorProfileId).OnDelete(DeleteBehavior.Cascade);
        b.HasOne(x => x.Category).WithMany().HasForeignKey(x => x.CategoryId).OnDelete(DeleteBehavior.Restrict);
    }
}

public class InvestorGeographyConfiguration : IEntityTypeConfiguration<InvestorGeography>
{
    public void Configure(EntityTypeBuilder<InvestorGeography> b)
    {
        b.ToTable("InvestorGeographies");
        b.HasKey(x => new { x.InvestorProfileId, x.CountryId });
        b.HasOne(x => x.InvestorProfile).WithMany(p => p.Geographies)
            .HasForeignKey(x => x.InvestorProfileId).OnDelete(DeleteBehavior.Cascade);
        b.HasOne(x => x.Country).WithMany().HasForeignKey(x => x.CountryId).OnDelete(DeleteBehavior.Restrict);
    }
}

public class PastInvestmentConfiguration : IEntityTypeConfiguration<PastInvestment>
{
    public void Configure(EntityTypeBuilder<PastInvestment> b)
    {
        b.ToTable("PastInvestments");
        b.Property(x => x.Company).HasMaxLength(200);
        b.Property(x => x.Amount).HasMaxLength(50);
        b.HasOne(x => x.InvestorProfile).WithMany(p => p.Investments)
            .HasForeignKey(x => x.InvestorProfileId).OnDelete(DeleteBehavior.Cascade);
    }
}
