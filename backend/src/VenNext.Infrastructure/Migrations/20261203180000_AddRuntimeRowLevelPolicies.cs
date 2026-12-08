using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using VenNext.Infrastructure.Persistence;

#nullable disable

namespace VenNext.Infrastructure.Migrations;

[DbContext(typeof(AppDbContext))]
[Migration("20261203180000_AddRuntimeRowLevelPolicies")]
public sealed class AddRuntimeRowLevelPolicies : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
            DO $$
            BEGIN
                IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname = 'vennext_api') THEN
                    EXECUTE 'CREATE ROLE vennext_api NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOLOGIN NOBYPASSRLS';
                END IF;
            END
            $$;

            ALTER ROLE vennext_api
                NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOLOGIN NOBYPASSRLS;

            CREATE SCHEMA IF NOT EXISTS vennext_private;
            REVOKE ALL ON SCHEMA vennext_private FROM PUBLIC;
            GRANT USAGE ON SCHEMA vennext_private TO vennext_api;

            CREATE OR REPLACE FUNCTION vennext_private.user_id()
            RETURNS uuid LANGUAGE sql STABLE
            AS $$ SELECT NULLIF(current_setting('vennext.user_id', true), '')::uuid $$;

            CREATE OR REPLACE FUNCTION vennext_private.user_role()
            RETURNS text LANGUAGE sql STABLE
            AS $$ SELECT NULLIF(current_setting('vennext.user_role', true), '') $$;

            CREATE OR REPLACE FUNCTION vennext_private.is_admin()
            RETURNS boolean LANGUAGE sql STABLE
            AS $$ SELECT COALESCE(vennext_private.user_role() = 'Admin', false) $$;

            CREATE OR REPLACE FUNCTION vennext_private.is_active_user()
            RETURNS boolean LANGUAGE sql STABLE
            AS $$ SELECT COALESCE(NULLIF(current_setting('vennext.user_suspended', true), '') = 'false', false) $$;

            CREATE OR REPLACE FUNCTION vennext_private.can_read_startup(startup_id uuid)
            RETURNS boolean LANGUAGE sql STABLE
            AS $$
                SELECT EXISTS (
                    SELECT 1 FROM public."Startups" s
                    WHERE s."Id" = startup_id
                      AND (s."OwnerId" = vennext_private.user_id()
                           OR s."Status" = 'Published'
                           OR vennext_private.is_admin())
                )
            $$;

            CREATE OR REPLACE FUNCTION vennext_private.can_access_deal(deal_id uuid)
            RETURNS boolean LANGUAGE sql STABLE
            AS $$
                SELECT EXISTS (
                    SELECT 1 FROM public."Deals" d
                    JOIN public."Startups" s ON s."Id" = d."StartupId"
                    WHERE d."Id" = deal_id
                      AND (d."InvestorId" = vennext_private.user_id()
                           OR s."OwnerId" = vennext_private.user_id()
                           OR vennext_private.is_admin())
                )
            $$;

            CREATE OR REPLACE FUNCTION vennext_private.can_access_offer(offer_id uuid)
            RETURNS boolean LANGUAGE sql STABLE
            AS $$
                SELECT EXISTS (
                    SELECT 1 FROM public."Offers" o
                    JOIN public."Startups" s ON s."Id" = o."StartupId"
                    WHERE o."Id" = offer_id
                      AND (o."InvestorId" = vennext_private.user_id()
                           OR s."OwnerId" = vennext_private.user_id()
                           OR vennext_private.is_admin())
                )
            $$;

            CREATE OR REPLACE FUNCTION vennext_private.can_access_investor_profile(profile_id uuid)
            RETURNS boolean LANGUAGE sql STABLE
            AS $$
                SELECT EXISTS (
                    SELECT 1 FROM public."InvestorProfiles" p
                    WHERE p."Id" = profile_id
                      AND (p."UserId" = vennext_private.user_id()
                           OR vennext_private.is_admin())
                )
            $$;

            CREATE OR REPLACE FUNCTION vennext_private.can_read_profile(profile_id uuid)
            RETURNS boolean LANGUAGE sql STABLE
            AS $$
                SELECT profile_id = vennext_private.user_id()
                    OR vennext_private.is_admin()
                    OR EXISTS (
                        SELECT 1 FROM public."Startups" s
                        WHERE s."OwnerId" = profile_id AND s."Status" = 'Published'
                    )
                    OR EXISTS (
                        SELECT 1 FROM public."Deals" d
                        JOIN public."Startups" s ON s."Id" = d."StartupId"
                        WHERE (s."OwnerId" = vennext_private.user_id()
                               AND d."InvestorId" = profile_id)
                           OR (d."InvestorId" = vennext_private.user_id()
                               AND s."OwnerId" = profile_id)
                    )
                    OR EXISTS (
                        SELECT 1 FROM public."Offers" o
                        JOIN public."Startups" s ON s."Id" = o."StartupId"
                        WHERE (s."OwnerId" = vennext_private.user_id()
                               AND o."InvestorId" = profile_id)
                           OR (o."InvestorId" = vennext_private.user_id()
                               AND s."OwnerId" = profile_id)
                    )
            $$;

            REVOKE ALL ON ALL FUNCTIONS IN SCHEMA vennext_private FROM PUBLIC;
            GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA vennext_private TO vennext_api;

            GRANT USAGE ON SCHEMA public TO vennext_api;
            GRANT SELECT, INSERT, UPDATE, DELETE ON
                public."Categories", public."Countries", public."UserProfiles", public."FileAssets",
                public."InvestorProfiles", public."InvestorIndustries", public."InvestorGeographies",
                public."PastInvestments", public."Startups", public."StartupTeamMembers",
                public."StartupDocuments", public."VerificationChecks", public."StartupFundAllocations",
                public."StartupMonthlyRevenues", public."StartupViews", public."Favorites",
                public."Offers", public."OfferVersions", public."Deals", public."DealMessages",
                public."DealEvents", public."DealFiles", public."Meetings", public."MeetingSlots",
                public."Notifications", public."Reports"
                TO vennext_api;
            GRANT USAGE, SELECT ON SEQUENCE
                public."Categories_Id_seq", public."Countries_Id_seq",
                public.startup_code_seq, public.offer_code_seq, public.deal_code_seq
                TO vennext_api;
            REVOKE CREATE ON SCHEMA public FROM vennext_api;

            CREATE POLICY "vennext_categories_read" ON public."Categories"
                FOR SELECT TO vennext_api
                USING (vennext_private.is_active_user() AND "IsActive");
            CREATE POLICY "vennext_categories_admin" ON public."Categories"
                FOR ALL TO vennext_api
                USING (vennext_private.is_active_user() AND vennext_private.is_admin())
                WITH CHECK (vennext_private.is_active_user() AND vennext_private.is_admin());

            CREATE POLICY "vennext_countries_read" ON public."Countries"
                FOR SELECT TO vennext_api
                USING (vennext_private.is_active_user() AND "IsActive");
            CREATE POLICY "vennext_countries_admin" ON public."Countries"
                FOR ALL TO vennext_api
                USING (vennext_private.is_active_user() AND vennext_private.is_admin())
                WITH CHECK (vennext_private.is_active_user() AND vennext_private.is_admin());

            CREATE POLICY "vennext_profiles_read" ON public."UserProfiles"
                FOR SELECT TO vennext_api
                USING (vennext_private.is_active_user() AND vennext_private.can_read_profile("Id"));
            CREATE POLICY "vennext_profiles_create" ON public."UserProfiles"
                FOR INSERT TO vennext_api
                WITH CHECK ("Id" = vennext_private.user_id()
                    AND "Role" IN ('Founder', 'Investor')
                    AND NOT "IsSuspended");
            CREATE POLICY "vennext_profiles_update" ON public."UserProfiles"
                FOR UPDATE TO vennext_api
                USING (vennext_private.is_active_user()
                    AND ("Id" = vennext_private.user_id() OR vennext_private.is_admin()))
                WITH CHECK (vennext_private.is_active_user()
                    AND (vennext_private.is_admin()
                         OR ("Id" = vennext_private.user_id()
                             AND "Role" = vennext_private.user_role())));

            CREATE OR REPLACE FUNCTION vennext_private.protect_profile_authority_fields()
            RETURNS trigger LANGUAGE plpgsql
            AS $$
            BEGIN
                IF NOT vennext_private.is_admin()
                   AND (NEW."Role" IS DISTINCT FROM OLD."Role"
                        OR NEW."IsSuspended" IS DISTINCT FROM OLD."IsSuspended") THEN
                    RAISE EXCEPTION 'Profile role and suspension are admin-managed'
                        USING ERRCODE = '42501';
                END IF;
                RETURN NEW;
            END
            $$;
            REVOKE ALL ON FUNCTION vennext_private.protect_profile_authority_fields() FROM PUBLIC;
            CREATE TRIGGER "TR_UserProfiles_ProtectAuthorityFields"
                BEFORE UPDATE ON public."UserProfiles"
                FOR EACH ROW EXECUTE FUNCTION vennext_private.protect_profile_authority_fields();

            CREATE POLICY "vennext_investor_profiles_read" ON public."InvestorProfiles"
                FOR SELECT TO vennext_api
                USING (vennext_private.is_active_user()
                    AND ("UserId" = vennext_private.user_id() OR vennext_private.is_admin()));
            CREATE POLICY "vennext_investor_profiles_create" ON public."InvestorProfiles"
                FOR INSERT TO vennext_api
                WITH CHECK (vennext_private.is_active_user()
                    AND "UserId" = vennext_private.user_id()
                    AND vennext_private.user_role() = 'Investor');
            CREATE POLICY "vennext_investor_profiles_update" ON public."InvestorProfiles"
                FOR UPDATE TO vennext_api
                USING (vennext_private.is_active_user()
                    AND ("UserId" = vennext_private.user_id() OR vennext_private.is_admin()))
                WITH CHECK (vennext_private.is_active_user()
                    AND ("UserId" = vennext_private.user_id() OR vennext_private.is_admin()));
            CREATE POLICY "vennext_investor_profiles_delete" ON public."InvestorProfiles"
                FOR DELETE TO vennext_api
                USING (vennext_private.is_admin());

            CREATE POLICY "vennext_investor_industries_access" ON public."InvestorIndustries"
                FOR ALL TO vennext_api
                USING (vennext_private.is_active_user()
                    AND vennext_private.can_access_investor_profile("InvestorProfileId"))
                WITH CHECK (vennext_private.is_active_user()
                    AND vennext_private.can_access_investor_profile("InvestorProfileId"));
            CREATE POLICY "vennext_investor_geographies_access" ON public."InvestorGeographies"
                FOR ALL TO vennext_api
                USING (vennext_private.is_active_user()
                    AND vennext_private.can_access_investor_profile("InvestorProfileId"))
                WITH CHECK (vennext_private.is_active_user()
                    AND vennext_private.can_access_investor_profile("InvestorProfileId"));
            CREATE POLICY "vennext_past_investments_access" ON public."PastInvestments"
                FOR ALL TO vennext_api
                USING (vennext_private.is_active_user()
                    AND vennext_private.can_access_investor_profile("InvestorProfileId"))
                WITH CHECK (vennext_private.is_active_user()
                    AND vennext_private.can_access_investor_profile("InvestorProfileId"));

            CREATE POLICY "vennext_startups_read" ON public."Startups"
                FOR SELECT TO vennext_api
                USING (vennext_private.is_active_user()
                    AND ("OwnerId" = vennext_private.user_id()
                         OR "Status" = 'Published'
                         OR vennext_private.is_admin()));
            CREATE POLICY "vennext_startups_create" ON public."Startups"
                FOR INSERT TO vennext_api
                WITH CHECK (vennext_private.is_active_user()
                    AND "OwnerId" = vennext_private.user_id()
                    AND vennext_private.user_role() = 'Founder');
            CREATE POLICY "vennext_startups_update" ON public."Startups"
                FOR UPDATE TO vennext_api
                USING (vennext_private.is_active_user()
                    AND ("OwnerId" = vennext_private.user_id() OR vennext_private.is_admin()))
                WITH CHECK (vennext_private.is_active_user()
                    AND ("OwnerId" = vennext_private.user_id() OR vennext_private.is_admin()));
            CREATE POLICY "vennext_startups_delete" ON public."Startups"
                FOR DELETE TO vennext_api
                USING (vennext_private.is_active_user() AND vennext_private.is_admin());

            CREATE POLICY "vennext_startup_children_read" ON public."StartupTeamMembers"
                FOR SELECT TO vennext_api
                USING (vennext_private.is_active_user() AND vennext_private.can_read_startup("StartupId"));
            CREATE POLICY "vennext_startup_children_write" ON public."StartupTeamMembers"
                FOR ALL TO vennext_api
                USING (vennext_private.is_active_user()
                    AND EXISTS (SELECT 1 FROM public."Startups" s
                        WHERE s."Id" = "StartupId"
                          AND (s."OwnerId" = vennext_private.user_id() OR vennext_private.is_admin())))
                WITH CHECK (vennext_private.is_active_user()
                    AND EXISTS (SELECT 1 FROM public."Startups" s
                        WHERE s."Id" = "StartupId"
                          AND (s."OwnerId" = vennext_private.user_id() OR vennext_private.is_admin())));

            CREATE POLICY "vennext_startup_documents_read" ON public."StartupDocuments"
                FOR SELECT TO vennext_api
                USING (vennext_private.is_active_user()
                    AND EXISTS (
                        SELECT 1 FROM public."Startups" s
                        WHERE s."Id" = "StartupId"
                          AND (s."OwnerId" = vennext_private.user_id()
                               OR vennext_private.is_admin()
                               OR (s."Status" = 'Published' AND (
                                   "Access" = 'Download'
                                   OR ("Access" = 'AfterFirstContact' AND EXISTS (
                                       SELECT 1 FROM public."Deals" d
                                       WHERE d."StartupId" = s."Id"
                                         AND d."InvestorId" = vennext_private.user_id()))
                                   OR ("Access" = 'DealRoomOnly' AND EXISTS (
                                       SELECT 1 FROM public."Deals" d
                                       WHERE d."StartupId" = s."Id"
                                         AND d."InvestorId" = vennext_private.user_id()))
                               )))
                    ));
            CREATE POLICY "vennext_startup_documents_write" ON public."StartupDocuments"
                FOR ALL TO vennext_api
                USING (vennext_private.is_active_user()
                    AND EXISTS (SELECT 1 FROM public."Startups" s
                        WHERE s."Id" = "StartupId"
                          AND (s."OwnerId" = vennext_private.user_id() OR vennext_private.is_admin())))
                WITH CHECK (vennext_private.is_active_user()
                    AND EXISTS (SELECT 1 FROM public."Startups" s
                        WHERE s."Id" = "StartupId"
                          AND (s."OwnerId" = vennext_private.user_id() OR vennext_private.is_admin())));

            CREATE POLICY "vennext_verification_read" ON public."VerificationChecks"
                FOR SELECT TO vennext_api
                USING (vennext_private.is_active_user()
                    AND (vennext_private.is_admin()
                         OR EXISTS (SELECT 1 FROM public."Startups" s
                            WHERE s."Id" = "StartupId" AND s."OwnerId" = vennext_private.user_id())));
            CREATE POLICY "vennext_verification_write" ON public."VerificationChecks"
                FOR ALL TO vennext_api
                USING (vennext_private.is_active_user()
                    AND (vennext_private.is_admin()
                         OR EXISTS (SELECT 1 FROM public."Startups" s
                            WHERE s."Id" = "StartupId" AND s."OwnerId" = vennext_private.user_id())))
                WITH CHECK (vennext_private.is_active_user()
                    AND (vennext_private.is_admin()
                         OR EXISTS (SELECT 1 FROM public."Startups" s
                            WHERE s."Id" = "StartupId" AND s."OwnerId" = vennext_private.user_id())));

            CREATE OR REPLACE FUNCTION vennext_private.protect_verification_fields()
            RETURNS trigger LANGUAGE plpgsql
            AS $$
            BEGIN
                IF NOT vennext_private.is_admin()
                   AND ((TG_OP = 'INSERT'
                         AND (NEW."Status" <> 'NotSubmitted'
                              OR NEW."ReviewerNote" IS NOT NULL
                              OR NEW."ReviewedById" IS NOT NULL
                              OR NEW."ReviewedAt" IS NOT NULL))
                        OR (TG_OP = 'UPDATE'
                            AND (NEW."Status" IS DISTINCT FROM OLD."Status"
                                 OR NEW."ReviewerNote" IS DISTINCT FROM OLD."ReviewerNote"
                                 OR NEW."ReviewedById" IS DISTINCT FROM OLD."ReviewedById"
                                 OR NEW."ReviewedAt" IS DISTINCT FROM OLD."ReviewedAt"))) THEN
                    RAISE EXCEPTION 'Verification decisions are admin-managed'
                        USING ERRCODE = '42501';
                END IF;
                RETURN NEW;
            END
            $$;
            REVOKE ALL ON FUNCTION vennext_private.protect_verification_fields() FROM PUBLIC;
            CREATE TRIGGER "TR_VerificationChecks_ProtectDecisionFields"
                BEFORE INSERT OR UPDATE ON public."VerificationChecks"
                FOR EACH ROW EXECUTE FUNCTION vennext_private.protect_verification_fields();

            CREATE OR REPLACE FUNCTION vennext_private.protect_offer_deal_parties()
            RETURNS trigger LANGUAGE plpgsql
            AS $$
            BEGIN
                IF NOT vennext_private.is_admin()
                   AND (NEW."StartupId" IS DISTINCT FROM OLD."StartupId"
                        OR NEW."InvestorId" IS DISTINCT FROM OLD."InvestorId") THEN
                    RAISE EXCEPTION 'Offer and deal parties cannot be changed'
                        USING ERRCODE = '42501';
                END IF;
                RETURN NEW;
            END
            $$;
            REVOKE ALL ON FUNCTION vennext_private.protect_offer_deal_parties() FROM PUBLIC;
            CREATE TRIGGER "TR_Offers_ProtectParties"
                BEFORE UPDATE ON public."Offers"
                FOR EACH ROW EXECUTE FUNCTION vennext_private.protect_offer_deal_parties();
            CREATE TRIGGER "TR_Deals_ProtectParties"
                BEFORE UPDATE ON public."Deals"
                FOR EACH ROW EXECUTE FUNCTION vennext_private.protect_offer_deal_parties();

            CREATE POLICY "vennext_fund_allocations_read" ON public."StartupFundAllocations"
                FOR SELECT TO vennext_api
                USING (vennext_private.is_active_user()
                    AND vennext_private.can_read_startup("StartupId"));
            CREATE POLICY "vennext_fund_allocations_write" ON public."StartupFundAllocations"
                FOR INSERT TO vennext_api
                WITH CHECK (vennext_private.is_active_user()
                    AND EXISTS (SELECT 1 FROM public."Startups" s
                        WHERE s."Id" = "StartupId"
                          AND (s."OwnerId" = vennext_private.user_id() OR vennext_private.is_admin())));
            CREATE POLICY "vennext_fund_allocations_update" ON public."StartupFundAllocations"
                FOR UPDATE TO vennext_api
                USING (vennext_private.is_active_user()
                    AND EXISTS (SELECT 1 FROM public."Startups" s
                        WHERE s."Id" = "StartupId"
                          AND (s."OwnerId" = vennext_private.user_id() OR vennext_private.is_admin())))
                WITH CHECK (vennext_private.is_active_user()
                    AND EXISTS (SELECT 1 FROM public."Startups" s
                        WHERE s."Id" = "StartupId"
                          AND (s."OwnerId" = vennext_private.user_id() OR vennext_private.is_admin())));
            CREATE POLICY "vennext_fund_allocations_delete" ON public."StartupFundAllocations"
                FOR DELETE TO vennext_api
                USING (vennext_private.is_active_user()
                    AND EXISTS (SELECT 1 FROM public."Startups" s
                        WHERE s."Id" = "StartupId"
                          AND (s."OwnerId" = vennext_private.user_id() OR vennext_private.is_admin())));
            CREATE POLICY "vennext_startup_revenue_read" ON public."StartupMonthlyRevenues"
                FOR SELECT TO vennext_api
                USING (vennext_private.is_active_user()
                    AND vennext_private.can_read_startup("StartupId"));
            CREATE POLICY "vennext_startup_revenue_write" ON public."StartupMonthlyRevenues"
                FOR INSERT TO vennext_api
                WITH CHECK (vennext_private.is_active_user()
                    AND EXISTS (SELECT 1 FROM public."Startups" s
                        WHERE s."Id" = "StartupId"
                          AND (s."OwnerId" = vennext_private.user_id() OR vennext_private.is_admin())));
            CREATE POLICY "vennext_startup_revenue_update" ON public."StartupMonthlyRevenues"
                FOR UPDATE TO vennext_api
                USING (vennext_private.is_active_user()
                    AND EXISTS (SELECT 1 FROM public."Startups" s
                        WHERE s."Id" = "StartupId"
                          AND (s."OwnerId" = vennext_private.user_id() OR vennext_private.is_admin())))
                WITH CHECK (vennext_private.is_active_user()
                    AND EXISTS (SELECT 1 FROM public."Startups" s
                        WHERE s."Id" = "StartupId"
                          AND (s."OwnerId" = vennext_private.user_id() OR vennext_private.is_admin())));
            CREATE POLICY "vennext_startup_revenue_delete" ON public."StartupMonthlyRevenues"
                FOR DELETE TO vennext_api
                USING (vennext_private.is_active_user()
                    AND EXISTS (SELECT 1 FROM public."Startups" s
                        WHERE s."Id" = "StartupId"
                          AND (s."OwnerId" = vennext_private.user_id() OR vennext_private.is_admin())));

            CREATE POLICY "vennext_startup_views_access" ON public."StartupViews"
                FOR ALL TO vennext_api
                USING (vennext_private.is_active_user()
                    AND ("InvestorId" = vennext_private.user_id()
                         OR vennext_private.is_admin()
                         OR EXISTS (SELECT 1 FROM public."Startups" s
                            WHERE s."Id" = "StartupId" AND s."OwnerId" = vennext_private.user_id())))
                WITH CHECK (vennext_private.is_active_user()
                    AND ("InvestorId" = vennext_private.user_id()
                         AND vennext_private.user_role() = 'Investor'
                         AND EXISTS (SELECT 1 FROM public."Startups" s
                            WHERE s."Id" = "StartupId" AND s."Status" = 'Published')));
            CREATE POLICY "vennext_favorites_access" ON public."Favorites"
                FOR ALL TO vennext_api
                USING (vennext_private.is_active_user()
                    AND ("InvestorId" = vennext_private.user_id() OR vennext_private.is_admin()))
                WITH CHECK (vennext_private.is_active_user()
                    AND "InvestorId" = vennext_private.user_id()
                    AND vennext_private.user_role() = 'Investor');

            CREATE POLICY "vennext_files_read" ON public."FileAssets"
                FOR SELECT TO vennext_api
                USING (vennext_private.is_active_user()
                    AND ("OwnerId" = vennext_private.user_id()
                         OR vennext_private.is_admin()
                         OR EXISTS (SELECT 1 FROM public."StartupDocuments" sd
                             WHERE sd."FileId" = "Id")
                         OR EXISTS (SELECT 1 FROM public."DealFiles" df
                             WHERE df."FileId" = "Id")));
            CREATE POLICY "vennext_files_create" ON public."FileAssets"
                FOR INSERT TO vennext_api
                WITH CHECK (vennext_private.is_active_user()
                    AND "OwnerId" = vennext_private.user_id()
                    AND "Bucket" = 'vennext-files'
                    AND "Path" LIKE vennext_private.user_id()::text || '/%');

            CREATE POLICY "vennext_offers_read" ON public."Offers"
                FOR SELECT TO vennext_api
                USING (vennext_private.is_active_user()
                    AND (vennext_private.is_admin()
                         OR "InvestorId" = vennext_private.user_id()
                         OR EXISTS (SELECT 1 FROM public."Startups" s
                            WHERE s."Id" = "StartupId" AND s."OwnerId" = vennext_private.user_id())));
            CREATE POLICY "vennext_offers_create" ON public."Offers"
                FOR INSERT TO vennext_api
                WITH CHECK (vennext_private.is_active_user()
                    AND "InvestorId" = vennext_private.user_id()
                    AND vennext_private.user_role() = 'Investor'
                    AND EXISTS (SELECT 1 FROM public."Startups" s
                        WHERE s."Id" = "StartupId" AND s."Status" = 'Published'));
            CREATE POLICY "vennext_offers_update" ON public."Offers"
                FOR UPDATE TO vennext_api
                USING (vennext_private.is_active_user()
                    AND (vennext_private.is_admin()
                         OR "InvestorId" = vennext_private.user_id()
                         OR EXISTS (SELECT 1 FROM public."Startups" s
                            WHERE s."Id" = "StartupId" AND s."OwnerId" = vennext_private.user_id())))
                WITH CHECK (vennext_private.is_active_user()
                    AND (vennext_private.is_admin()
                         OR "InvestorId" = vennext_private.user_id()
                         OR EXISTS (SELECT 1 FROM public."Startups" s
                            WHERE s."Id" = "StartupId" AND s."OwnerId" = vennext_private.user_id())));
            CREATE POLICY "vennext_offer_versions_read" ON public."OfferVersions"
                FOR SELECT TO vennext_api
                USING (vennext_private.is_active_user()
                    AND vennext_private.can_access_offer("OfferId"));
            CREATE POLICY "vennext_offer_versions_create" ON public."OfferVersions"
                FOR INSERT TO vennext_api
                WITH CHECK (vennext_private.is_active_user()
                    AND EXISTS (SELECT 1 FROM public."Offers" o
                        JOIN public."Startups" s ON s."Id" = o."StartupId"
                        WHERE o."Id" = "OfferId"
                          AND ((o."InvestorId" = vennext_private.user_id()
                                AND vennext_private.user_role() = 'Investor'
                                AND "ProposedBy" = 'Investor')
                               OR (s."OwnerId" = vennext_private.user_id()
                                   AND vennext_private.user_role() = 'Founder'
                                   AND "ProposedBy" = 'Founder')
                               OR vennext_private.is_admin())));

            CREATE POLICY "vennext_deals_read" ON public."Deals"
                FOR SELECT TO vennext_api
                USING (vennext_private.is_active_user()
                    AND (vennext_private.is_admin()
                         OR "InvestorId" = vennext_private.user_id()
                         OR EXISTS (SELECT 1 FROM public."Startups" s
                            WHERE s."Id" = "StartupId" AND s."OwnerId" = vennext_private.user_id())));
            CREATE POLICY "vennext_deals_create" ON public."Deals"
                FOR INSERT TO vennext_api
                WITH CHECK (vennext_private.is_active_user()
                    AND (vennext_private.is_admin()
                         OR ("InvestorId" = vennext_private.user_id()
                             AND vennext_private.user_role() = 'Investor'
                             AND EXISTS (SELECT 1 FROM public."Startups" s
                                WHERE s."Id" = "StartupId" AND s."Status" = 'Published'))
                         OR (vennext_private.user_role() = 'Founder'
                             AND EXISTS (SELECT 1 FROM public."Startups" s
                                WHERE s."Id" = "StartupId" AND s."OwnerId" = vennext_private.user_id())
                             AND EXISTS (SELECT 1 FROM public."Offers" o
                                WHERE o."StartupId" = "StartupId" AND o."InvestorId" = "InvestorId")));
            CREATE POLICY "vennext_deals_update" ON public."Deals"
                FOR UPDATE TO vennext_api
                USING (vennext_private.is_active_user()
                    AND (vennext_private.is_admin()
                         OR "InvestorId" = vennext_private.user_id()
                         OR EXISTS (SELECT 1 FROM public."Startups" s
                            WHERE s."Id" = "StartupId" AND s."OwnerId" = vennext_private.user_id())))
                WITH CHECK (vennext_private.is_active_user()
                    AND (vennext_private.is_admin()
                         OR "InvestorId" = vennext_private.user_id()
                         OR EXISTS (SELECT 1 FROM public."Startups" s
                            WHERE s."Id" = "StartupId" AND s."OwnerId" = vennext_private.user_id())));
            CREATE POLICY "vennext_deal_messages_read" ON public."DealMessages"
                FOR SELECT TO vennext_api
                USING (vennext_private.is_active_user()
                    AND vennext_private.can_access_deal("DealId"));
            CREATE POLICY "vennext_deal_messages_create" ON public."DealMessages"
                FOR INSERT TO vennext_api
                WITH CHECK (vennext_private.is_active_user()
                    AND vennext_private.can_access_deal("DealId")
                    AND "SenderId" = vennext_private.user_id());
            CREATE POLICY "vennext_deal_events_read" ON public."DealEvents"
                FOR SELECT TO vennext_api
                USING (vennext_private.is_active_user()
                    AND vennext_private.can_access_deal("DealId"));
            CREATE POLICY "vennext_deal_events_create" ON public."DealEvents"
                FOR INSERT TO vennext_api
                WITH CHECK (vennext_private.is_active_user()
                    AND vennext_private.can_access_deal("DealId")
                    AND ("ActorId" IS NULL OR "ActorId" = vennext_private.user_id()
                         OR vennext_private.is_admin()));
            CREATE POLICY "vennext_deal_files_read" ON public."DealFiles"
                FOR SELECT TO vennext_api
                USING (vennext_private.is_active_user()
                    AND vennext_private.can_access_deal("DealId")
                    AND ("Visibility" = 'BothParties' OR "UploadedById" = vennext_private.user_id()
                         OR vennext_private.is_admin()));
            CREATE POLICY "vennext_deal_files_create" ON public."DealFiles"
                FOR INSERT TO vennext_api
                WITH CHECK (vennext_private.is_active_user()
                    AND vennext_private.can_access_deal("DealId")
                    AND "UploadedById" = vennext_private.user_id());
            CREATE POLICY "vennext_meetings_read" ON public."Meetings"
                FOR SELECT TO vennext_api
                USING (vennext_private.is_active_user()
                    AND vennext_private.can_access_deal("DealId"));
            CREATE POLICY "vennext_meetings_create" ON public."Meetings"
                FOR INSERT TO vennext_api
                WITH CHECK (vennext_private.is_active_user()
                    AND vennext_private.can_access_deal("DealId")
                    AND "RequestedById" = vennext_private.user_id());
            CREATE POLICY "vennext_meetings_update" ON public."Meetings"
                FOR UPDATE TO vennext_api
                USING (vennext_private.is_active_user()
                    AND vennext_private.can_access_deal("DealId"))
                WITH CHECK (vennext_private.is_active_user()
                    AND vennext_private.can_access_deal("DealId")
                    AND "RequestedById" IS NOT NULL);
            CREATE POLICY "vennext_meetings_delete" ON public."Meetings"
                FOR DELETE TO vennext_api
                USING (vennext_private.is_active_user()
                    AND ("RequestedById" = vennext_private.user_id()
                         OR vennext_private.is_admin()));
            CREATE POLICY "vennext_meeting_slots_access" ON public."MeetingSlots"
                FOR ALL TO vennext_api
                USING (vennext_private.is_active_user()
                    AND EXISTS (SELECT 1 FROM public."Meetings" m
                        WHERE m."Id" = "MeetingId"
                          AND vennext_private.can_access_deal(m."DealId")))
                WITH CHECK (vennext_private.is_active_user()
                    AND EXISTS (SELECT 1 FROM public."Meetings" m
                        WHERE m."Id" = "MeetingId"
                          AND vennext_private.can_access_deal(m."DealId")));

            CREATE POLICY "vennext_notifications_read" ON public."Notifications"
                FOR SELECT TO vennext_api
                USING (vennext_private.is_active_user()
                    AND ("UserId" = vennext_private.user_id() OR vennext_private.is_admin()));
            CREATE POLICY "vennext_notifications_update" ON public."Notifications"
                FOR UPDATE TO vennext_api
                USING (vennext_private.is_active_user()
                    AND ("UserId" = vennext_private.user_id() OR vennext_private.is_admin()))
                WITH CHECK (vennext_private.is_active_user()
                    AND ("UserId" = vennext_private.user_id() OR vennext_private.is_admin()));
            CREATE POLICY "vennext_reports_read" ON public."Reports"
                FOR SELECT TO vennext_api
                USING (vennext_private.is_active_user()
                    AND ("ReporterId" = vennext_private.user_id() OR vennext_private.is_admin()));
            CREATE POLICY "vennext_reports_create" ON public."Reports"
                FOR INSERT TO vennext_api
                WITH CHECK (vennext_private.is_active_user()
                    AND "ReporterId" = vennext_private.user_id());
            CREATE POLICY "vennext_reports_admin_update" ON public."Reports"
                FOR UPDATE TO vennext_api
                USING (vennext_private.is_active_user() AND vennext_private.is_admin())
                WITH CHECK (vennext_private.is_active_user() AND vennext_private.is_admin());
            """);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
            DROP POLICY IF EXISTS "vennext_categories_read" ON public."Categories";
            DROP POLICY IF EXISTS "vennext_categories_admin" ON public."Categories";
            DROP POLICY IF EXISTS "vennext_countries_read" ON public."Countries";
            DROP POLICY IF EXISTS "vennext_countries_admin" ON public."Countries";
            DROP POLICY IF EXISTS "vennext_profiles_read" ON public."UserProfiles";
            DROP POLICY IF EXISTS "vennext_profiles_create" ON public."UserProfiles";
            DROP POLICY IF EXISTS "vennext_profiles_update" ON public."UserProfiles";
            DROP POLICY IF EXISTS "vennext_investor_profiles_read" ON public."InvestorProfiles";
            DROP POLICY IF EXISTS "vennext_investor_profiles_create" ON public."InvestorProfiles";
            DROP POLICY IF EXISTS "vennext_investor_profiles_update" ON public."InvestorProfiles";
            DROP POLICY IF EXISTS "vennext_investor_profiles_delete" ON public."InvestorProfiles";
            DROP POLICY IF EXISTS "vennext_investor_industries_access" ON public."InvestorIndustries";
            DROP POLICY IF EXISTS "vennext_investor_geographies_access" ON public."InvestorGeographies";
            DROP POLICY IF EXISTS "vennext_past_investments_access" ON public."PastInvestments";
            DROP POLICY IF EXISTS "vennext_startups_read" ON public."Startups";
            DROP POLICY IF EXISTS "vennext_startups_create" ON public."Startups";
            DROP POLICY IF EXISTS "vennext_startups_update" ON public."Startups";
            DROP POLICY IF EXISTS "vennext_startups_delete" ON public."Startups";
            DROP POLICY IF EXISTS "vennext_startup_children_read" ON public."StartupTeamMembers";
            DROP POLICY IF EXISTS "vennext_startup_children_write" ON public."StartupTeamMembers";
            DROP POLICY IF EXISTS "vennext_startup_documents_read" ON public."StartupDocuments";
            DROP POLICY IF EXISTS "vennext_startup_documents_write" ON public."StartupDocuments";
            DROP POLICY IF EXISTS "vennext_verification_read" ON public."VerificationChecks";
            DROP POLICY IF EXISTS "vennext_verification_write" ON public."VerificationChecks";
            DROP POLICY IF EXISTS "vennext_fund_allocations_read" ON public."StartupFundAllocations";
            DROP POLICY IF EXISTS "vennext_fund_allocations_write" ON public."StartupFundAllocations";
            DROP POLICY IF EXISTS "vennext_fund_allocations_update" ON public."StartupFundAllocations";
            DROP POLICY IF EXISTS "vennext_fund_allocations_delete" ON public."StartupFundAllocations";
            DROP POLICY IF EXISTS "vennext_startup_revenue_read" ON public."StartupMonthlyRevenues";
            DROP POLICY IF EXISTS "vennext_startup_revenue_write" ON public."StartupMonthlyRevenues";
            DROP POLICY IF EXISTS "vennext_startup_revenue_update" ON public."StartupMonthlyRevenues";
            DROP POLICY IF EXISTS "vennext_startup_revenue_delete" ON public."StartupMonthlyRevenues";
            DROP POLICY IF EXISTS "vennext_startup_views_access" ON public."StartupViews";
            DROP POLICY IF EXISTS "vennext_favorites_access" ON public."Favorites";
            DROP POLICY IF EXISTS "vennext_files_read" ON public."FileAssets";
            DROP POLICY IF EXISTS "vennext_files_create" ON public."FileAssets";
            DROP POLICY IF EXISTS "vennext_offers_read" ON public."Offers";
            DROP POLICY IF EXISTS "vennext_offers_create" ON public."Offers";
            DROP POLICY IF EXISTS "vennext_offers_update" ON public."Offers";
            DROP POLICY IF EXISTS "vennext_offer_versions_read" ON public."OfferVersions";
            DROP POLICY IF EXISTS "vennext_offer_versions_create" ON public."OfferVersions";
            DROP POLICY IF EXISTS "vennext_deals_read" ON public."Deals";
            DROP POLICY IF EXISTS "vennext_deals_create" ON public."Deals";
            DROP POLICY IF EXISTS "vennext_deals_update" ON public."Deals";
            DROP POLICY IF EXISTS "vennext_deal_messages_read" ON public."DealMessages";
            DROP POLICY IF EXISTS "vennext_deal_messages_create" ON public."DealMessages";
            DROP POLICY IF EXISTS "vennext_deal_events_read" ON public."DealEvents";
            DROP POLICY IF EXISTS "vennext_deal_events_create" ON public."DealEvents";
            DROP POLICY IF EXISTS "vennext_deal_files_read" ON public."DealFiles";
            DROP POLICY IF EXISTS "vennext_deal_files_create" ON public."DealFiles";
            DROP POLICY IF EXISTS "vennext_meetings_read" ON public."Meetings";
            DROP POLICY IF EXISTS "vennext_meetings_create" ON public."Meetings";
            DROP POLICY IF EXISTS "vennext_meetings_update" ON public."Meetings";
            DROP POLICY IF EXISTS "vennext_meetings_delete" ON public."Meetings";
            DROP POLICY IF EXISTS "vennext_meeting_slots_access" ON public."MeetingSlots";
            DROP POLICY IF EXISTS "vennext_notifications_read" ON public."Notifications";
            DROP POLICY IF EXISTS "vennext_notifications_update" ON public."Notifications";
            DROP POLICY IF EXISTS "vennext_reports_read" ON public."Reports";
            DROP POLICY IF EXISTS "vennext_reports_create" ON public."Reports";
            DROP POLICY IF EXISTS "vennext_reports_admin_update" ON public."Reports";

            DROP TRIGGER IF EXISTS "TR_UserProfiles_ProtectAuthorityFields" ON public."UserProfiles";
            DROP TRIGGER IF EXISTS "TR_VerificationChecks_ProtectDecisionFields" ON public."VerificationChecks";
            DROP TRIGGER IF EXISTS "TR_Offers_ProtectParties" ON public."Offers";
            DROP TRIGGER IF EXISTS "TR_Deals_ProtectParties" ON public."Deals";
            DROP FUNCTION IF EXISTS vennext_private.protect_profile_authority_fields();
            DROP FUNCTION IF EXISTS vennext_private.protect_verification_fields();
            DROP FUNCTION IF EXISTS vennext_private.protect_offer_deal_parties();
            DROP FUNCTION IF EXISTS vennext_private.can_read_profile(uuid);
            DROP FUNCTION IF EXISTS vennext_private.can_access_investor_profile(uuid);
            DROP FUNCTION IF EXISTS vennext_private.can_access_offer(uuid);
            DROP FUNCTION IF EXISTS vennext_private.can_access_deal(uuid);
            DROP FUNCTION IF EXISTS vennext_private.can_read_startup(uuid);
            DROP FUNCTION IF EXISTS vennext_private.is_active_user();
            DROP FUNCTION IF EXISTS vennext_private.is_admin();
            DROP FUNCTION IF EXISTS vennext_private.user_role();
            DROP FUNCTION IF EXISTS vennext_private.user_id();
            REVOKE ALL ON
                public."Categories", public."Countries", public."UserProfiles", public."FileAssets",
                public."InvestorProfiles", public."InvestorIndustries", public."InvestorGeographies",
                public."PastInvestments", public."Startups", public."StartupTeamMembers",
                public."StartupDocuments", public."VerificationChecks", public."StartupFundAllocations",
                public."StartupMonthlyRevenues", public."StartupViews", public."Favorites",
                public."Offers", public."OfferVersions", public."Deals", public."DealMessages",
                public."DealEvents", public."DealFiles", public."Meetings", public."MeetingSlots",
                public."Notifications", public."Reports"
                FROM vennext_api;
            REVOKE ALL ON SEQUENCE
                public."Categories_Id_seq", public."Countries_Id_seq",
                public.startup_code_seq, public.offer_code_seq, public.deal_code_seq
                FROM vennext_api;
            REVOKE CREATE ON SCHEMA public FROM vennext_api;
            REVOKE USAGE ON SCHEMA vennext_private FROM vennext_api;
            ALTER ROLE vennext_api
                NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOLOGIN NOBYPASSRLS;
            DROP SCHEMA IF EXISTS vennext_private;
            """);
    }
}
