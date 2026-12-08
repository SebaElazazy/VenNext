# Runtime database role and row-level security

The API must not connect as Supabase's `postgres` owner. The `20261203180000_AddRuntimeRowLevelPolicies`
migration creates the `vennext_api` role without login, grants only the API's table/sequence privileges,
and installs row policies. The API sets verified JWT user id, profile role, and suspension state as
transaction-local settings before authorization and controller queries. Policies use those values; they
are not read from user-editable JWT metadata.

## Provision the database

Do not run migrations against a production project until its backup and change window are confirmed.
Applying the migrations creates the application tables and seeds reference data. The RLS migration also
creates the non-login `vennext_api` role and its policies.

Run migrations with a database-owner connection, kept separate from the API runtime connection:

```powershell
$env:VENNEXT_CONNECTION = '<owner connection string>'
dotnet ef database update --project src/VenNext.Infrastructure --startup-project src/VenNext.Api
Remove-Item Env:VENNEXT_CONNECTION
```

The `VENNEXT_CONNECTION` value is only for the migration command. Never set it as the API's
`ConnectionStrings__Supabase` value.

After applying migrations, enable login for the new role and set a unique, generated password using
Supabase SQL Editor (replace the placeholder locally; never commit or share it):

```sql
ALTER ROLE vennext_api
    WITH LOGIN PASSWORD '<generate-a-unique-password>'
    NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS;
```

Set the API's local `ConnectionStrings:Supabase` to the Session Pooler using the `vennext_api` role:

```text
Host=aws-0-eu-west-1.pooler.supabase.com;Port=5432;Database=postgres;Username=vennext_api.<project-ref>;Password=<role-password>;SSL Mode=Require
```

The API validates that its connection username is `vennext_api` (optionally with the Session Pooler
project suffix) and refuses owner-role connections. Run the API only after its runtime role is enabled.

## RLS model

- The API validates Supabase JWTs, then loads the authoritative role and suspension state from
  `UserProfiles` under a self-row policy.
- A request transaction sets `vennext.user_id`, `vennext.user_role`, and `vennext.user_suspended`
  with transaction-local `set_config`; pooled connections do not retain another request's identity.
- Published startups and their permitted public data are readable by authenticated active users.
  Draft startup data is restricted to its owner and admins.
- Profiles, investor data, offers, deals, files, notifications, and reports are restricted to their
  owner/participants and admins according to their parent relationship.
- Admin role and suspension changes are protected by a database trigger; only an admin context can
  change them. The initial Admin profile must be assigned by a trusted database owner.
- The role has no `BYPASSRLS`, table ownership, schema creation, or role-management privileges.

The migration has not been applied to any Supabase database by this change. After migration, verify
profile creation, own-profile access, published startup reads, and cross-user denial with separate
test accounts before deployment.
