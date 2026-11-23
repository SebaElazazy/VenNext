using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace VenNext.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AlignDomainWithFrontend : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ReviewDecisions");

            migrationBuilder.DropIndex(
                name: "IX_InvestorProfiles_IsIdentityVerified",
                table: "InvestorProfiles");

            migrationBuilder.DropIndex(
                name: "IX_Deals_StartupId_InvestorId",
                table: "Deals");

            migrationBuilder.DropColumn(
                name: "TermsAcceptedAt",
                table: "UserProfiles");

            migrationBuilder.DropColumn(
                name: "UpdatedSinceApproval",
                table: "Startups");

            migrationBuilder.DropColumn(
                name: "ReminderSentAt",
                table: "Meetings");

            migrationBuilder.DropColumn(
                name: "IdentityVerifiedAt",
                table: "InvestorProfiles");

            migrationBuilder.DropColumn(
                name: "IsIdentityVerified",
                table: "InvestorProfiles");

            migrationBuilder.CreateTable(
                name: "StartupFundAllocations",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    StartupId = table.Column<Guid>(type: "uuid", nullable: false),
                    Label = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    Percentage = table.Column<decimal>(type: "numeric(5,2)", precision: 5, scale: 2, nullable: false),
                    Color = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    SortOrder = table.Column<int>(type: "integer", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_StartupFundAllocations", x => x.Id);
                    table.ForeignKey(
                        name: "FK_StartupFundAllocations_Startups_StartupId",
                        column: x => x.StartupId,
                        principalTable: "Startups",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "StartupMonthlyRevenues",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    StartupId = table.Column<Guid>(type: "uuid", nullable: false),
                    Amount = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                    IsProjected = table.Column<bool>(type: "boolean", nullable: false),
                    MonthLabel = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: true),
                    SortOrder = table.Column<int>(type: "integer", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_StartupMonthlyRevenues", x => x.Id);
                    table.ForeignKey(
                        name: "FK_StartupMonthlyRevenues_Startups_StartupId",
                        column: x => x.StartupId,
                        principalTable: "Startups",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Deals_StartupId_InvestorId",
                table: "Deals",
                columns: new[] { "StartupId", "InvestorId" });

            migrationBuilder.CreateIndex(
                name: "IX_StartupFundAllocations_StartupId_SortOrder",
                table: "StartupFundAllocations",
                columns: new[] { "StartupId", "SortOrder" });

            migrationBuilder.CreateIndex(
                name: "IX_StartupMonthlyRevenues_StartupId_SortOrder",
                table: "StartupMonthlyRevenues",
                columns: new[] { "StartupId", "SortOrder" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "StartupFundAllocations");

            migrationBuilder.DropTable(
                name: "StartupMonthlyRevenues");

            migrationBuilder.DropIndex(
                name: "IX_Deals_StartupId_InvestorId",
                table: "Deals");

            migrationBuilder.AddColumn<DateTime>(
                name: "TermsAcceptedAt",
                table: "UserProfiles",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "UpdatedSinceApproval",
                table: "Startups",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<DateTime>(
                name: "ReminderSentAt",
                table: "Meetings",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "IdentityVerifiedAt",
                table: "InvestorProfiles",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsIdentityVerified",
                table: "InvestorProfiles",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.CreateTable(
                name: "ReviewDecisions",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    StartupId = table.Column<Guid>(type: "uuid", nullable: false),
                    AdminId = table.Column<Guid>(type: "uuid", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    Decision = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    Note = table.Column<string>(type: "character varying(2000)", maxLength: 2000, nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ReviewDecisions", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ReviewDecisions_Startups_StartupId",
                        column: x => x.StartupId,
                        principalTable: "Startups",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_ReviewDecisions_UserProfiles_AdminId",
                        column: x => x.AdminId,
                        principalTable: "UserProfiles",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_InvestorProfiles_IsIdentityVerified",
                table: "InvestorProfiles",
                column: "IsIdentityVerified");

            migrationBuilder.CreateIndex(
                name: "IX_Deals_StartupId_InvestorId",
                table: "Deals",
                columns: new[] { "StartupId", "InvestorId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_ReviewDecisions_AdminId",
                table: "ReviewDecisions",
                column: "AdminId");

            migrationBuilder.CreateIndex(
                name: "IX_ReviewDecisions_StartupId",
                table: "ReviewDecisions",
                column: "StartupId");
        }
    }
}
