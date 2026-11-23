# VenNext Backend

ASP.NET Core Web API on Supabase Postgres (database) and Supabase Auth (authentication).
Frontend lives in `../web`. Full design: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Status
Phase 0 (database layer): domain entities, EF Core configurations, `AppDbContext`, Supabase wiring, health and ping endpoints.
Nothing else is implemented yet (no auth, no services, no real controllers).

## Prerequisites
- .NET SDK 10 (if you are on .NET 9, change `TargetFramework` in `Directory.Build.props` and the package versions `10.0.*` to `9.0.*`)
- `dotnet tool install --global dotnet-ef`
- A Supabase project

## Layout
```
backend/
  VenNext.Backend.slnx
  Directory.Build.props
  src/
    VenNext.Domain          entities, enums (no dependencies)
    VenNext.Application     DTOs, service and repository interfaces, services, validators (empty for now)
    VenNext.Infrastructure  EF Core, configurations, DbContext, repositories, storage, email, jobs
    VenNext.Api             controllers, middleware, Program.cs
  tests/
  docs/
```

## Connection string (never commit it)
Use the Supabase *Connect* panel. If the direct connection does not work from your network (it can be IPv6 only),
use the session-mode pooler string instead. Append `SSL Mode=Require;Trust Server Certificate=true`.

```powershell
cd backend
dotnet user-secrets set "ConnectionStrings:Supabase" "Host=...;Port=5432;Database=postgres;Username=...;Password=...;SSL Mode=Require;Trust Server Certificate=true" --project src/VenNext.Api
$env:VENNEXT_CONNECTION = "<same string>"   # used only by dotnet ef database update
```

## Create the database (code first)
```powershell
cd backend
dotnet restore
dotnet build

# 1. generate the first migration (does not connect to the database)
dotnet ef migrations add InitialCreate --project src/VenNext.Infrastructure --output-dir Persistence/Migrations

# 2. review the generated files, then apply them to Supabase
dotnet ef database update --project src/VenNext.Infrastructure
```

### Then lock the tables from the browser (Row Level Security)
The `EnableRowLevelSecurity` migration explicitly enables RLS on every current VenNext application table and excludes `__EFMigrationsHistory`. It creates no policies. Supabase `anon` and `authenticated` access therefore has no row access through RLS; the API's database role must be configured to bypass RLS (for example, as the table owner or a role with `BYPASSRLS`) if it needs unrestricted server-side access.

**Every future migration that creates an application table must also enable RLS on that table in the same `Up` migration** with an explicit `ALTER TABLE public."TableName" ENABLE ROW LEVEL SECURITY;` statement. Add the matching `DISABLE ROW LEVEL SECURITY` statement to `Down`. Do not include `__EFMigrationsHistory`.

### Seed the first Admin
Create the user in Supabase Auth (Dashboard, Authentication, Add user), copy its `id`, then run in the SQL editor:
```sql
INSERT INTO "UserProfiles" ("Id","Email","FullName","Organization","TimeZone","Role","IsSuspended","CreatedAt",
  "Notifications_Offers","Notifications_Updates","Notifications_Meetings","Notifications_Messages","Notifications_Digest")
VALUES ('<supabase-user-id>','admin@example.com','Admin','VenNext','UTC','Admin',false,now(),true,true,true,true,false);
```
(Column names for the notification switches may differ slightly: check the generated migration.)

## Run
```powershell
dotnet run --project src/VenNext.Api
# https://localhost:7180/api/v1/ping   and   /health   and (Development) /openapi/v1.json
```

## Push to GitHub
```powershell
git checkout -b feat/backend-database
git add backend
git commit -m "feat(backend): ASP.NET Core solution with EF Core code-first model for Supabase Postgres"
git push -u origin feat/backend-database
```
Make sure no connection string or key is in any committed file (`appsettings*.json` keep it empty).
