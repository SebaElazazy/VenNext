# VenNext

A reviewed private-investment marketplace for the Gulf and North Africa. Founders publish startup profiles, investors discover them and make offers, and both sides negotiate in a shared Deal Room.

## Tech stack

- **Frontend (`web/`):** React, TypeScript, Vite, Tailwind CSS
- **Backend (`backend/`):** ASP.NET Core (.NET 10), Entity Framework Core
- **Database, auth and file storage:** Supabase (PostgreSQL with row-level security)

## Project data

Project files and data are on Google Drive: [VenNext Drive folder](https://drive.google.com/drive/folders/1QtjTSYCoKalgn1hHtyw-NAkCwG_ffduT?usp=sharing)

## Prerequisites

- .NET 10 SDK
- Node.js 22.22 or newer
- A Supabase project
- EF Core tool: `dotnet tool install --global dotnet-ef`

## Setup

Commands are for PowerShell, starting from the repository root.

### 1. Supabase

- Create a Supabase project. The API expects ES256 (asymmetric) JWT signing keys.
- Create a **private** storage bucket named `vennext-files`. Its access policies are not included in this repository.
- In `backend/src/VenNext.Api/appsettings.json`, set `Supabase:Url` to your project URL.

### 2. Database and backend secrets

Follow [backend/docs/RLS_SETUP.md](backend/docs/RLS_SETUP.md) from the `backend` folder: run the migrations with the owner connection, then enable login for the `vennext_api` role.

Then store the runtime secrets locally (never commit them):

```powershell
cd backend
dotnet user-secrets set "ConnectionStrings:Supabase" "<vennext_api connection string>" --project src/VenNext.Api
dotnet user-secrets set "Supabase:ServiceRoleKey" "<service role key>" --project src/VenNext.Api
```

### 3. Run the backend

```powershell
dotnet dev-certs https --trust
dotnet run --project src/VenNext.Api --launch-profile https
```

Swagger: https://localhost:7180/swagger

### 4. Run the frontend

In a second terminal, from the repository root:

```powershell
cd web
Copy-Item .env.example .env.local
```

Fill in `web/.env.local`:

```env
VITE_SUPABASE_URL=<your Supabase project URL>
VITE_SUPABASE_ANON_KEY=<your anon or publishable key>
VITE_API_URL=https://localhost:7180
```

```powershell
npm install
npm run dev
```

Open http://localhost:5173 (the backend allows this origin in development).

## Docs

- [AGENTS.md](AGENTS.md): conventions, commands and design rules
- [ARCHITECTURE.md](docs/ARCHITECTURE.md): stack, structure, routing, state
- [Business requirements (BRD)](docs/Startup_Investment_Platform_BRD_EN_FINAL.pdf)
- [TASKS.md](docs/TASKS.md): build checklist
- [WORKLOG.md](docs/WORKLOG.md): dated log of what was done and why
- [Design spec](docs/design_handoff_vennext/README.md)
