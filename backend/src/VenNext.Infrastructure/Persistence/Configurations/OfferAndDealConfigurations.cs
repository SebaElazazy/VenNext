using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using VenNext.Domain.Entities;

namespace VenNext.Infrastructure.Persistence.Configurations;

public class OfferConfiguration : IEntityTypeConfiguration<Offer>
{
    public void Configure(EntityTypeBuilder<Offer> b)
    {
        b.ToTable("Offers");

        b.Property(x => x.Code).HasMaxLength(20)
            .HasDefaultValueSql("'OF-' || nextval('offer_code_seq')::text")
            .ValueGeneratedOnAdd();
        b.HasIndex(x => x.Code).IsUnique();

        b.Property(x => x.RowVersion).IsRowVersion();
        b.Property(x => x.Status).HasConversion<string>().HasMaxLength(30);
        b.Property(x => x.AwaitingParty).HasConversion<string>().HasMaxLength(20);

        b.HasOne(x => x.Startup).WithMany(s => s.Offers).HasForeignKey(x => x.StartupId).OnDelete(DeleteBehavior.Restrict);
        b.HasOne(x => x.Investor).WithMany().HasForeignKey(x => x.InvestorId).OnDelete(DeleteBehavior.Restrict);
        b.HasOne(x => x.Deal).WithMany(d => d.Offers).HasForeignKey(x => x.DealId).OnDelete(DeleteBehavior.SetNull);

        b.HasIndex(x => new { x.InvestorId, x.Status });
        b.HasIndex(x => new { x.StartupId, x.Status });
        b.HasIndex(x => x.ExpiresOn);
    }
}

public class OfferVersionConfiguration : IEntityTypeConfiguration<OfferVersion>
{
    public void Configure(EntityTypeBuilder<OfferVersion> b)
    {
        b.ToTable("OfferVersions");
        b.Property(x => x.ProposedBy).HasConversion<string>().HasMaxLength(20);
        b.Property(x => x.PartnershipType).HasConversion<string>().HasMaxLength(30);
        b.Property(x => x.Amount).HasPrecision(18, 2);
        b.Property(x => x.Percentage).HasPrecision(5, 2);
        b.Property(x => x.Message).HasMaxLength(4000);
        // Conditions is a List<string>, mapped to a Postgres text[] column. ValueAdded is a [Flags] int.

        b.HasIndex(x => new { x.OfferId, x.VersionNumber }).IsUnique();
        b.HasOne(x => x.Offer).WithMany(o => o.Versions).HasForeignKey(x => x.OfferId).OnDelete(DeleteBehavior.Cascade);
    }
}

public class DealConfiguration : IEntityTypeConfiguration<Deal>
{
    public void Configure(EntityTypeBuilder<Deal> b)
    {
        b.ToTable("Deals");

        b.Property(x => x.Code).HasMaxLength(20)
            .HasDefaultValueSql("'DR-' || lpad(nextval('deal_code_seq')::text, 4, '0')")
            .ValueGeneratedOnAdd();
        b.HasIndex(x => x.Code).IsUnique();

        b.Property(x => x.Status).HasConversion<string>().HasMaxLength(20);

        b.HasOne(x => x.Startup).WithMany().HasForeignKey(x => x.StartupId).OnDelete(DeleteBehavior.Restrict);
        b.HasOne(x => x.Investor).WithMany().HasForeignKey(x => x.InvestorId).OnDelete(DeleteBehavior.Restrict);

        b.HasIndex(x => new { x.StartupId, x.InvestorId });
        b.HasIndex(x => x.InvestorId);
    }
}

public class DealMessageConfiguration : IEntityTypeConfiguration<DealMessage>
{
    public void Configure(EntityTypeBuilder<DealMessage> b)
    {
        b.ToTable("DealMessages");
        b.Property(x => x.Text).HasMaxLength(4000);
        b.HasIndex(x => new { x.DealId, x.CreatedAt });
        b.HasOne(x => x.Deal).WithMany(d => d.Messages).HasForeignKey(x => x.DealId).OnDelete(DeleteBehavior.Cascade);
        b.HasOne<UserProfile>().WithMany().HasForeignKey(x => x.SenderId).OnDelete(DeleteBehavior.Restrict);
    }
}

public class DealEventConfiguration : IEntityTypeConfiguration<DealEvent>
{
    public void Configure(EntityTypeBuilder<DealEvent> b)
    {
        b.ToTable("DealEvents");
        b.Property(x => x.Kind).HasConversion<string>().HasMaxLength(30);
        b.Property(x => x.Title).HasMaxLength(200);
        b.Property(x => x.Body).HasMaxLength(4000);
        b.HasIndex(x => new { x.DealId, x.CreatedAt });
        b.HasOne(x => x.Deal).WithMany(d => d.Events).HasForeignKey(x => x.DealId).OnDelete(DeleteBehavior.Cascade);
        b.HasOne<UserProfile>().WithMany().HasForeignKey(x => x.ActorId).OnDelete(DeleteBehavior.Restrict);
        b.HasOne<OfferVersion>().WithMany().HasForeignKey(x => x.OfferVersionId).OnDelete(DeleteBehavior.SetNull);
    }
}

public class DealFileConfiguration : IEntityTypeConfiguration<DealFile>
{
    public void Configure(EntityTypeBuilder<DealFile> b)
    {
        b.ToTable("DealFiles");
        b.Property(x => x.Visibility).HasConversion<string>().HasMaxLength(20);
        b.HasOne(x => x.Deal).WithMany(d => d.Files).HasForeignKey(x => x.DealId).OnDelete(DeleteBehavior.Cascade);
        b.HasOne(x => x.File).WithMany().HasForeignKey(x => x.FileId).OnDelete(DeleteBehavior.Restrict);
        b.HasOne<UserProfile>().WithMany().HasForeignKey(x => x.UploadedById).OnDelete(DeleteBehavior.Restrict);
    }
}

public class MeetingConfiguration : IEntityTypeConfiguration<Meeting>
{
    public void Configure(EntityTypeBuilder<Meeting> b)
    {
        b.ToTable("Meetings");
        b.Property(x => x.Title).HasMaxLength(200);
        b.Property(x => x.Agenda).HasMaxLength(2000);
        b.Property(x => x.VideoLink).HasMaxLength(500);
        b.Property(x => x.Status).HasConversion<string>().HasMaxLength(20);
        b.HasIndex(x => new { x.Status, x.ConfirmedStartsAt });
        b.HasOne(x => x.Deal).WithMany(d => d.Meetings).HasForeignKey(x => x.DealId).OnDelete(DeleteBehavior.Cascade);
        b.HasOne<UserProfile>().WithMany().HasForeignKey(x => x.RequestedById).OnDelete(DeleteBehavior.Restrict);
    }
}

public class MeetingSlotConfiguration : IEntityTypeConfiguration<MeetingSlot>
{
    public void Configure(EntityTypeBuilder<MeetingSlot> b)
    {
        b.ToTable("MeetingSlots");
        b.HasOne(x => x.Meeting).WithMany(m => m.Slots).HasForeignKey(x => x.MeetingId).OnDelete(DeleteBehavior.Cascade);
    }
}
