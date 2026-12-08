# VenNext Backend Architecture

Source documents: `docs/Startup_Investment_Platform_BRD_EN_FINAL.pdf` and the React frontend in `web/`.
Decisions: ASP.NET Core Web API, Supabase Postgres (EF Core code first), Supabase Auth, no ASP.NET Identity.

## 1. Style
One deployable Web API, four projects, plain layering. No CQRS, MediatR, microservices or event bus.

| Project | Responsibility | May reference |
|---|---|---|
| Domain | Entities, enums, invariants | nothing |
| Application | DTOs, service and repository interfaces, services (use-cases), FluentValidation validators | Domain |
| Infrastructure | EF Core DbContext and configurations, migrations, repositories, Supabase Storage, email, background jobs | Application, Domain |
| Api | Controllers, auth policies, middleware (errors to ProblemDetails), SignalR hub, Program.cs | Application, Infrastructure |

Rules: controllers contain no business logic and never return entities; services own business rules; repositories own queries;
business errors are exceptions mapped to 404/403/409/422 in one middleware.

## 2. Authentication and authorization
- Supabase Auth handles sign-up, login, email OTP (6 digits), password reset and sessions. The frontend uses `supabase-js` for auth only.
- The API validates the Supabase JWT (`JwtBearer`, JWKS or shared secret, audience `authenticated`) and reads the user id from `sub`.
- `UserProfile.Id` = Supabase user id. The role is read from `UserProfile.Role` (never from user-editable `user_metadata`).
- First login: `POST /api/v1/me/onboard` creates the profile. It accepts only `founder` or `investor`, once. Admins are seeded manually.
- Policies: `FounderOnly`, `InvestorOnly`, `AdminOnly`, `VerifiedInvestor` (sending offers). Resource handlers: own startup, offer parties, deal participants, document access level.
- Suspended users are rejected on every request (and banned in Supabase through the Admin API).
- The `service_role` key lives only in backend configuration, never in the frontend (`VITE_` variables are public).
- All application tables have RLS enabled. The API uses the non-owner `vennext_api` database role and
  supplies transaction-local, JWT-verified user context; the browser's `anon` key has no application-table grants.
- Database-owner connections are reserved for migrations. See [RLS_SETUP.md](RLS_SETUP.md) for role provisioning and migration steps.

## 3. Database (EF Core code first, Postgres)
Conventions: Guid v7 keys, UTC timestamps (`timestamptz`), `decimal(18,2)` USD, enums stored as strings, `[Flags]` enums stored as integers,
public codes from sequences (`VN-1000`, `OF-1000`, `DR-0001`), `xmin` concurrency token on Startups and Offers.

| Table | Purpose |
|---|---|
| Countries, Categories | Reference data (seeded: 9 countries, 6 industries). Categories are admin-managed |
| UserProfiles | Profile of each Supabase user: role, org, country, time zone, suspended flag, notification switches |
| FileAssets | Metadata of files in Supabase Storage |
| InvestorProfiles, InvestorIndustries, InvestorGeographies, PastInvestments | Investor profile (BRD 7.4) |
| Startups | Startup profile. Wizard sections Canvas, Plan, Financials, Terms are complex-type columns (e.g. `Terms_RequiredAmount`) |
| StartupTeamMembers, StartupDocuments | Team (no accounts) and files |
| VerificationChecks | Three checks per startup (Identity, Business, Documents), unique per startup and type |
| ReviewDecisions | Admin decision history |
| StartupViews, Favorites | Profile views (one per investor per day), saved startups |
| Offers, OfferVersions | Offer header and versioned terms (v1 original, v2+ counters) |
| Deals, DealMessages, DealEvents, DealFiles, Meetings, MeetingSlots | Deal Room |
| Notifications, Reports | Notifications and user reports |

Relationships: User 1-1 InvestorProfile; User 1-N Startup (1 allowed for now); Startup 1-N TeamMembers, Documents, Offers; Startup 1-3 VerificationChecks;
Offer 1-N OfferVersions; Deal unique per (Startup, Investor); Deal 1-N Messages, Events, Files, Meetings; Meeting 1-N Slots.
Users are never deleted (suspended instead), so foreign keys to users are `Restrict`.

Derived, not stored: dashboard figures, readiness percentages, deal pipeline, the Verified badge (all three checks Verified).

Offer state machine (OfferService):
Pending -> Accepted / Rejected / ChangesRequested / UnderNegotiation (founder). ChangesRequested -> UnderNegotiation (investor revises).
UnderNegotiation -> Accepted / Rejected / UnderNegotiation (the awaited party). Investor may Withdraw while open. Expired by a job after `ExpiresOn`.
Accepted is non-binding: no money moves and nothing is signed on the platform.

## 4. API (base `/api/v1`, JSON camelCase, enums use the frontend labels, ProblemDetails errors, paging `{items,page,pageSize,totalCount}`)
| Area | Endpoints |
|---|---|
| Account | `POST /me/onboard`, `GET/PUT /account/profile`, `GET/PUT /account/notification-preferences` |
| Reference | `GET /categories`, `GET /countries` |
| Investor | `GET/PUT /investors/me/profile`, `POST/DELETE /investors/me/photo` |
| Founder startup | `GET/POST /startups/me`, `PUT /startups/me/sections/{company,problem,team,canvas,plan,financials,terms}`, `POST /startups/me/submit`, logo and pitch-deck upload, `GET /startups/me/verification`, `POST /startups/me/verification/{type}/documents` |
| Discovery | `GET /startups?q&industry&stage&minAsk&maxAsk&partnership&country&verifiedOnly&revenue&status&sort&page&pageSize`, `GET /startups/{id}`, `GET /startups/{id}/offer-context`, document download, `GET/PUT/DELETE /favorites` |
| Offers | `POST /startups/{id}/offers`, `GET /offers/sent`, `GET /offers/received`, `GET /offers/{id}`, `POST /offers/{id}/accept\|reject\|request-changes\|counter\|withdraw` |
| Deals | `POST /startups/{id}/contact`, `GET /deals`, `GET /deals/{id}`, messages, files, notes, meetings (`propose-slots`, `confirm`, `cancel`), SignalR `/hubs/deals` |
| Notifications / dashboards | `GET /notifications`, `POST /notifications/{id}/read`, `POST /notifications/read-all`, `GET /dashboards/founder\|investor\|admin` |
| Admin | review queue and detail, `POST /admin/startups/{id}/decision`, `PUT /admin/startups/{id}/verification/{type}`, users, categories, reports, offers (read-only) |

## 5. Frontend integration
REST over HTTPS with `Authorization: Bearer <Supabase access token>`. Each `web/src/api/*.ts` function maps to one endpoint
(`getStartups` -> `GET /startups`, `getDeal` -> `GET /deals/{id}`, `getFounderDashboard` -> `GET /dashboards/founder`, and so on).
The frontend must not be changed until approved. Changes that will be needed then: rewrite the `api/` internals and `session.tsx`,
CSP `connect-src` for the Supabase URL and the API origin (or a same-origin proxy), replace `useFakeSave`, update `.env.example`,
and adapt dashboard types that expect pre-formatted strings.

## 6. Packages
Npgsql.EntityFrameworkCore.PostgreSQL, Microsoft.EntityFrameworkCore.Design, Microsoft.AspNetCore.Authentication.JwtBearer (phase 1),
FluentValidation, Microsoft.AspNetCore.OpenApi (+ Scalar.AspNetCore), Serilog.AspNetCore, MailKit.
Tests: xunit, Microsoft.AspNetCore.Mvc.Testing, Testcontainers.PostgreSql, NSubstitute. SignalR, rate limiting, health checks and hosted services are built in.

## 7. Implementation phases
0 Skeleton and database (this commit) · 1 Supabase JWT, onboarding, account · 2 Reference data, investor profile · 3 Startup wizard and uploads ·
4 Admin review, verification, publish · 5 Browse, details, favorites, views · 6 Offers · 7 Notifications and email · 8 Dashboards ·
9 Deal Room and SignalR · 10 Meetings · 11 Admin users, categories, reports · 12 Tests and hardening.

## 8. Assumptions and gaps (decisions taken as defaults, change before the phase that uses them)
- One startup per founder (rule, not schema). Browse and details require login. Deal created on first contact or first founder response to an offer.
- Investor identity must be Admin-verified before sending offers (`InvestorProfile.IsIdentityVerified`). Offer amounts outside the startup's ticket range only warn.
- Editing a published startup keeps it live and sets `UpdatedSinceApproval`. Meeting video link is a generated URL. Notification emails via SMTP.
- Frontend data the wizard does not collect, stored as nullable columns for now: tagline, last round valuation, return cap. Still missing: use-of-funds breakdown,
  monthly revenue history for the chart, document access levels in the wizard, a "report" action in the UI, per-check controls in the Admin UI.
- Country lists differ between sign-up (9, with Kuwait) and Browse (8, "UAE"); the `Countries` table is the single source and the frontend must follow it.
- Industries are admin-managed data, but the frontend has a hard-coded `Industry` union.
