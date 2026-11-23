using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace VenNext.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class EnableRowLevelSecurity : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                ALTER TABLE public."Categories" ENABLE ROW LEVEL SECURITY;
                ALTER TABLE public."Countries" ENABLE ROW LEVEL SECURITY;
                ALTER TABLE public."DealEvents" ENABLE ROW LEVEL SECURITY;
                ALTER TABLE public."DealFiles" ENABLE ROW LEVEL SECURITY;
                ALTER TABLE public."DealMessages" ENABLE ROW LEVEL SECURITY;
                ALTER TABLE public."Deals" ENABLE ROW LEVEL SECURITY;
                ALTER TABLE public."Favorites" ENABLE ROW LEVEL SECURITY;
                ALTER TABLE public."FileAssets" ENABLE ROW LEVEL SECURITY;
                ALTER TABLE public."InvestorGeographies" ENABLE ROW LEVEL SECURITY;
                ALTER TABLE public."InvestorIndustries" ENABLE ROW LEVEL SECURITY;
                ALTER TABLE public."InvestorProfiles" ENABLE ROW LEVEL SECURITY;
                ALTER TABLE public."MeetingSlots" ENABLE ROW LEVEL SECURITY;
                ALTER TABLE public."Meetings" ENABLE ROW LEVEL SECURITY;
                ALTER TABLE public."Notifications" ENABLE ROW LEVEL SECURITY;
                ALTER TABLE public."OfferVersions" ENABLE ROW LEVEL SECURITY;
                ALTER TABLE public."Offers" ENABLE ROW LEVEL SECURITY;
                ALTER TABLE public."PastInvestments" ENABLE ROW LEVEL SECURITY;
                ALTER TABLE public."Reports" ENABLE ROW LEVEL SECURITY;
                ALTER TABLE public."StartupDocuments" ENABLE ROW LEVEL SECURITY;
                ALTER TABLE public."StartupFundAllocations" ENABLE ROW LEVEL SECURITY;
                ALTER TABLE public."StartupMonthlyRevenues" ENABLE ROW LEVEL SECURITY;
                ALTER TABLE public."StartupTeamMembers" ENABLE ROW LEVEL SECURITY;
                ALTER TABLE public."StartupViews" ENABLE ROW LEVEL SECURITY;
                ALTER TABLE public."Startups" ENABLE ROW LEVEL SECURITY;
                ALTER TABLE public."UserProfiles" ENABLE ROW LEVEL SECURITY;
                ALTER TABLE public."VerificationChecks" ENABLE ROW LEVEL SECURITY;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                ALTER TABLE public."Categories" DISABLE ROW LEVEL SECURITY;
                ALTER TABLE public."Countries" DISABLE ROW LEVEL SECURITY;
                ALTER TABLE public."DealEvents" DISABLE ROW LEVEL SECURITY;
                ALTER TABLE public."DealFiles" DISABLE ROW LEVEL SECURITY;
                ALTER TABLE public."DealMessages" DISABLE ROW LEVEL SECURITY;
                ALTER TABLE public."Deals" DISABLE ROW LEVEL SECURITY;
                ALTER TABLE public."Favorites" DISABLE ROW LEVEL SECURITY;
                ALTER TABLE public."FileAssets" DISABLE ROW LEVEL SECURITY;
                ALTER TABLE public."InvestorGeographies" DISABLE ROW LEVEL SECURITY;
                ALTER TABLE public."InvestorIndustries" DISABLE ROW LEVEL SECURITY;
                ALTER TABLE public."InvestorProfiles" DISABLE ROW LEVEL SECURITY;
                ALTER TABLE public."MeetingSlots" DISABLE ROW LEVEL SECURITY;
                ALTER TABLE public."Meetings" DISABLE ROW LEVEL SECURITY;
                ALTER TABLE public."Notifications" DISABLE ROW LEVEL SECURITY;
                ALTER TABLE public."OfferVersions" DISABLE ROW LEVEL SECURITY;
                ALTER TABLE public."Offers" DISABLE ROW LEVEL SECURITY;
                ALTER TABLE public."PastInvestments" DISABLE ROW LEVEL SECURITY;
                ALTER TABLE public."Reports" DISABLE ROW LEVEL SECURITY;
                ALTER TABLE public."StartupDocuments" DISABLE ROW LEVEL SECURITY;
                ALTER TABLE public."StartupFundAllocations" DISABLE ROW LEVEL SECURITY;
                ALTER TABLE public."StartupMonthlyRevenues" DISABLE ROW LEVEL SECURITY;
                ALTER TABLE public."StartupTeamMembers" DISABLE ROW LEVEL SECURITY;
                ALTER TABLE public."StartupViews" DISABLE ROW LEVEL SECURITY;
                ALTER TABLE public."Startups" DISABLE ROW LEVEL SECURITY;
                ALTER TABLE public."UserProfiles" DISABLE ROW LEVEL SECURITY;
                ALTER TABLE public."VerificationChecks" DISABLE ROW LEVEL SECURITY;
                """);
        }
    }
}
