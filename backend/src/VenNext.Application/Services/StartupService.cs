
using VenNext.Application.DTOs;
using VenNext.Application.Common;
using VenNext.Application.Interfaces.Repositories;
using VenNext.Application.Interfaces.Services;
using VenNext.Domain.Common;
using VenNext.Domain.Entities;
using VenNext.Domain.Enums;

namespace VenNext.Application.Services;

public class StartupService(
    IStartupRepository startupRepository,
    IUserProfileRepository userProfileRepository) : IStartupService
{
    public async Task<ICollection<StartupListItem>> GetStartupsAsync(
        StartupStatus? status,
        int? categoryId,
        int? countryId,
        string? stage,
        bool publishedOnly,
        CancellationToken ct = default)
    {
        var startups = await startupRepository.ListForListingAsync(
            status, categoryId, countryId, stage, publishedOnly, ct);

        return startups.Select(s => new StartupListItem(
            s.Id,
            s.Code,
            s.Name,
            string.IsNullOrWhiteSpace(s.Tagline) ? null : s.Tagline,
            s.Category?.Name,
            s.Stage?.ToString(),
            s.City,
            s.Country?.Name,
            s.Status,
            s.FoundedOn,
            s.PublishedAt,
            s.EmployeeCount,
            new StartupListTermsDto(
                s.Terms.RequiredAmount,
                s.Terms.MinTicket,
                s.Terms.Partnership?.ToString()),
            new StartupListFinancialsDto(
                s.Financials.MonthlyRevenue)
        )).ToList();
    }

    public async Task<ICollection<StartupDto>> GetOwnedStartupsAsync(Guid ownerId, CancellationToken ct = default)
    {
        var startups = await startupRepository.ListOwnedByAsync(ownerId, ct);
        return startups.Select(MapToDto).ToList();
    }

    public async Task<StartupDto?> GetStartupAsync(Guid id, CancellationToken ct = default)
    {
        var startup = await startupRepository.GetWithDetailsAsync(id, ct);
        if (startup is null)
            return null;

        return MapToDto(startup);
    }

    public async Task RecordInvestorViewAsync(Guid startupId, Guid investorId, CancellationToken ct = default)
    {
        var startup = await startupRepository.GetByIdAsync(startupId, ct);
        if (startup?.Status != StartupStatus.Published)
            return;

        await startupRepository.RecordInvestorViewAsync(
            startupId,
            investorId,
            DateOnly.FromDateTime(DateTime.UtcNow),
            ct);
    }

    public async Task<StartupDto> CreateStartupAsync(
        CreateStartupRequest request,
        Guid ownerId,
        CancellationToken ct = default)
    {
        var owner = await userProfileRepository.GetByIdAsync(ownerId, ct)
            ?? throw new KeyNotFoundException("Owner profile not found.");
        var logo = request.LogoFileId is Guid logoId
            ? await GetOwnedStartupFileAsync(logoId, ownerId, isPdf: false, ct)
            : null;
        var deck = request.DeckFileId is Guid deckId
            ? await GetOwnedStartupFileAsync(deckId, ownerId, isPdf: true, ct)
            : null;

        var startup = new Startup
        {
            OwnerId = ownerId,
            Owner = owner,
            Status = StartupStatus.Draft,
            RowVersion = 0,
            Name = request.Name,
            CategoryId = request.CategoryId,
            FoundedOn = request.FoundedOn,
            City = request.City ?? string.Empty,
            CountryId = request.CountryId,
            Website = request.Website ?? string.Empty,
            Tagline = request.Tagline ?? string.Empty,
            Description = request.Description ?? string.Empty,
            Stage = ParseOptionalEnum<Stage>(request.Stage, "stage"),
            EmployeeCount = request.EmployeeCount,
            CurrentStatus = ParseOptionalEnum<CurrentStatus>(request.CurrentStatus, "current status"),
            LogoFileId = logo?.Id,
            Problem = request.Problem ?? string.Empty,
            Solution = request.Solution ?? string.Empty,
            TargetMarket = request.TargetMarket ?? string.Empty,
            BusinessModel = request.BusinessModel ?? string.Empty,
            UserCount = request.UserCount,
            GrowthPercent = request.GrowthPercent,
            Canvas = request.Canvas is null ? new() : MapCanvas(request.Canvas),
            Plan = request.Plan is null ? new() : MapPlan(request.Plan),
            Financials = request.Financials is null ? new() : MapFinancials(request.Financials),
            Terms = request.Terms is null ? new() : MapTerms(request.Terms),
            TeamMembers = request.Team?.Select((member, index) => new StartupTeamMember
            {
                Name = member.Name,
                Role = member.Role,
                Experience = member.Experience,
                SortOrder = index,
            }).ToList() ?? new List<StartupTeamMember>(),
        };

        if (deck is not null)
            startup.Documents.Add(new StartupDocument
            {
                FileId = deck.Id,
                File = deck,
                Purpose = DocumentPurpose.PitchDeck,
                Access = DocumentAccess.AfterFirstContact,
            });

        await startupRepository.AddAsync(startup, ct);
        await startupRepository.SaveChangesAsync(ct);

        return MapToDto(startup);
    }

    public async Task<StartupDto> UpdateStartupAsync(
        Guid id,
        UpdateStartupRequest request,
        Guid userId,
        CancellationToken ct = default)
    {
        var startup = await startupRepository.GetByIdAsync(id, ct)
            ?? throw new KeyNotFoundException("Startup not found.");

        if (startup.OwnerId != userId)
            throw new UnauthorizedAccessException("You are not the owner of this startup.");
        var logo = request.LogoFileId is Guid logoId
            ? await GetOwnedStartupFileAsync(logoId, userId, isPdf: false, ct)
            : null;
        var deck = request.DeckFileId is Guid deckId
            ? await GetOwnedStartupFileAsync(deckId, userId, isPdf: true, ct)
            : null;

        if (request.Name is not null) startup.Name = request.Name;
        if (request.CategoryId is not null) startup.CategoryId = request.CategoryId;
        if (request.FoundedOn is not null) startup.FoundedOn = request.FoundedOn;
        if (request.City is not null) startup.City = request.City;
        if (request.CountryId is not null) startup.CountryId = request.CountryId;
        if (request.Website is not null) startup.Website = request.Website;
        if (request.Tagline is not null) startup.Tagline = request.Tagline;
        if (request.Description is not null) startup.Description = request.Description;
        if (request.Stage is not null)
            startup.Stage = ParseOptionalEnum<Stage>(request.Stage, "stage");
        if (request.EmployeeCount is not null) startup.EmployeeCount = request.EmployeeCount;
        if (request.CurrentStatus is not null)
            startup.CurrentStatus = ParseOptionalEnum<CurrentStatus>(request.CurrentStatus, "current status");
        if (request.Problem is not null) startup.Problem = request.Problem;
        if (request.Solution is not null) startup.Solution = request.Solution;
        if (request.TargetMarket is not null) startup.TargetMarket = request.TargetMarket;
        if (request.BusinessModel is not null) startup.BusinessModel = request.BusinessModel;
        if (request.UserCount is not null) startup.UserCount = request.UserCount;
        if (request.GrowthPercent is not null) startup.GrowthPercent = request.GrowthPercent;
        if (logo is not null) startup.LogoFileId = logo.Id;
        if (deck is not null && !startup.Documents.Any(document => document.FileId == deck.Id))
            startup.Documents.Add(new StartupDocument
            {
                FileId = deck.Id,
                File = deck,
                Purpose = DocumentPurpose.PitchDeck,
                Access = DocumentAccess.AfterFirstContact,
            });
        if (request.Canvas is not null)
        {
            startup.Canvas.Partners = request.Canvas.Partners;
            startup.Canvas.Activities = request.Canvas.Activities;
            startup.Canvas.Resources = request.Canvas.Resources;
            startup.Canvas.ValueProposition = request.Canvas.ValueProposition;
            startup.Canvas.Relationships = request.Canvas.Relationships;
            startup.Canvas.Segments = request.Canvas.Segments;
            startup.Canvas.Channels = request.Canvas.Channels;
            startup.Canvas.Costs = request.Canvas.Costs;
            startup.Canvas.Revenue = request.Canvas.Revenue;
        }
        if (request.Plan is not null)
        {
            startup.Plan.Summary = request.Plan.Summary;
            startup.Plan.Market = request.Plan.Market;
            startup.Plan.Customers = request.Plan.Customers;
            startup.Plan.Competitors = request.Plan.Competitors;
            startup.Plan.Marketing = request.Plan.Marketing;
            startup.Plan.Operations = request.Plan.Operations;
            startup.Plan.Growth = request.Plan.Growth;
        }
        if (request.Financials is not null)
        {
            startup.Financials.RevenueToDate = request.Financials.RevenueToDate;
            startup.Financials.MonthlyRevenue = request.Financials.MonthlyRevenue;
            startup.Financials.AnnualRevenue = request.Financials.AnnualRevenue;
            startup.Financials.MonthlyExpenses = request.Financials.MonthlyExpenses;
            startup.Financials.MonthlyNet = request.Financials.MonthlyNet;
            startup.Financials.ExpectedRevenue = request.Financials.ExpectedRevenue;
            startup.Financials.ExpectedExpenses = request.Financials.ExpectedExpenses;
            startup.Financials.ExpectedGrowthPercent = request.Financials.ExpectedGrowthPercent;
            startup.Financials.ExpectedProfit = request.Financials.ExpectedProfit;
        }
        if (request.Terms is not null)
        {
            startup.Terms.RequiredAmount = request.Terms.RequiredAmount;
            startup.Terms.MinTicket = request.Terms.MinTicket;
            startup.Terms.MaxTicket = request.Terms.MaxTicket;
            startup.Terms.Purpose = request.Terms.Purpose;
            if (request.Terms.PreferredInvestorType is not null)
                startup.Terms.PreferredInvestorType = ParseOptionalEnum<InvestorType>(request.Terms.PreferredInvestorType, "preferred investor type");
            startup.Terms.PreferredExpertise = (ValueAdded)(request.Terms.PreferredExpertise ?? 0);
            if (request.Terms.Partnership is not null)
                startup.Terms.Partnership = ParseOptionalEnum<PartnershipType>(request.Terms.Partnership, "partnership");
            startup.Terms.EquityPercent = request.Terms.EquityPercent;
            startup.Terms.DurationMonths = request.Terms.DurationMonths;
            startup.Terms.TermsNote = request.Terms.TermsNote;
            if (request.Terms.LastRoundValuation is not null)
                startup.Terms.LastRoundValuation = request.Terms.LastRoundValuation;
            if (request.Terms.ReturnCapMultiple is not null)
                startup.Terms.ReturnCapMultiple = request.Terms.ReturnCapMultiple;
        }
        if (request.Team is not null)
        {
            startup.TeamMembers.Clear();
            var sortOrder = 0;
            foreach (var member in request.Team)
            {
                startup.TeamMembers.Add(new StartupTeamMember
                {
                    Name = member.Name,
                    Role = member.Role,
                    Experience = member.Experience,
                    SortOrder = sortOrder++
                });
            }
        }

        await startupRepository.SaveChangesAsync(ct);

        return MapToDto(startup);
    }

    public async Task SubmitForReviewAsync(
        Guid id,
        Guid userId,
        CancellationToken ct = default)
    {
        var startup = await startupRepository.GetByIdAsync(id, ct)
            ?? throw new KeyNotFoundException("Startup not found.");

        if (startup.OwnerId != userId)
            throw new UnauthorizedAccessException("You are not the owner of this startup.");

        startup.Status = StartupStatus.InReview;
        startup.SubmittedAt = DateTime.UtcNow;

        await startupRepository.SaveChangesAsync(ct);
    }

    public async Task ReviewStartupAsync(
        Guid id,
        ReviewStartupRequest request,
        Guid adminId,
        CancellationToken ct = default)
    {
        var startup = await startupRepository.GetByIdAsync(id, ct)
            ?? throw new KeyNotFoundException("Startup not found.");

        startup.Status = request.Status;
        startup.ReviewNote = request.ReviewNote;

        if (request.Status == StartupStatus.Published)
            startup.PublishedAt = DateTime.UtcNow;

        await startupRepository.SaveChangesAsync(ct);
    }

    private static StartupDto MapToDto(Startup s)
    {
        return new StartupDto(
            s.Id,
            s.Code,
            s.OwnerId,
            s.Owner.FullName,
            s.Owner.Organization,
            s.Status,
            s.ReviewNote,
            s.SubmittedAt,
            s.PublishedAt,
            s.Name,
            s.CategoryId,
            s.Category?.Name,
            s.FoundedOn,
            s.City,
            s.CountryId,
            s.Country?.Name,
            s.Website,
            s.Tagline,
            s.Description,
            s.Stage?.ToString(),
            s.EmployeeCount,
            s.CurrentStatus?.ToString(),
            s.LogoFileId,
            s.Problem,
            s.Solution,
            s.TargetMarket,
            s.BusinessModel,
            s.UserCount,
            s.GrowthPercent,
            new CanvasSectionDto(
                s.Canvas.Partners,
                s.Canvas.Activities,
                s.Canvas.Resources,
                s.Canvas.ValueProposition,
                s.Canvas.Relationships,
                s.Canvas.Segments,
                s.Canvas.Channels,
                s.Canvas.Costs,
                s.Canvas.Revenue),
            new PlanSectionDto(
                s.Plan.Summary,
                s.Plan.Market,
                s.Plan.Customers,
                s.Plan.Competitors,
                s.Plan.Marketing,
                s.Plan.Operations,
                s.Plan.Growth),
            new FinancialSectionDto(
                s.Financials.RevenueToDate,
                s.Financials.MonthlyRevenue,
                s.Financials.AnnualRevenue,
                s.Financials.MonthlyExpenses,
                s.Financials.MonthlyNet,
                s.Financials.ExpectedRevenue,
                s.Financials.ExpectedExpenses,
                s.Financials.ExpectedGrowthPercent,
                s.Financials.ExpectedProfit),
            new TermsSectionDto(
                s.Terms.RequiredAmount,
                s.Terms.MinTicket,
                s.Terms.MaxTicket,
                s.Terms.Purpose,
                s.Terms.PreferredInvestorType?.ToString(),
                (int?)s.Terms.PreferredExpertise,
                s.Terms.Partnership?.ToString(),
                s.Terms.EquityPercent,
                s.Terms.DurationMonths,
                s.Terms.TermsNote,
                s.Terms.LastRoundValuation,
                s.Terms.ReturnCapMultiple),
            s.TeamMembers
                .OrderBy(t => t.SortOrder)
                .Select(t => new StartupTeamMemberDto(t.Id, t.Name, t.Role, t.Experience, t.SortOrder))
                .ToList(),
            s.Documents
                .Select(d => new StartupDocumentDto(
                    d.Id,
                    d.FileId,
                    d.File.OriginalName,
                    d.File.ContentType,
                    d.File.SizeBytes,
                    d.Purpose,
                    d.Access))
                .ToList(),
            s.RowVersion);
    }

    private async Task<FileAsset> GetOwnedStartupFileAsync(Guid fileId, Guid ownerId, bool isPdf, CancellationToken ct)
    {
        var asset = await userProfileRepository.GetFileAssetByIdAsync(fileId, ct)
            ?? throw new KeyNotFoundException("Uploaded file metadata was not found.");
        var expectedContentType = isPdf
            ? asset.ContentType.Equals("application/pdf", StringComparison.OrdinalIgnoreCase)
            : asset.ContentType.StartsWith("image/", StringComparison.OrdinalIgnoreCase);
        var maxBytes = isPdf ? 20L * 1024 * 1024 : 2L * 1024 * 1024;
        if (asset.OwnerId != ownerId ||
            asset.Bucket != "vennext-files" ||
            !OwnedFilePath.IsOwnedInFolder(asset.Path, "startups", ownerId) ||
            !expectedContentType ||
            asset.SizeBytes <= 0 ||
            asset.SizeBytes > maxBytes)
            throw new UnauthorizedAccessException("The selected file is not owned by this startup.");
        return asset;
    }

    private static TEnum? ParseOptionalEnum<TEnum>(string? value, string field)
        where TEnum : struct, Enum
    {
        if (string.IsNullOrWhiteSpace(value))
            return null;
        if (Enum.TryParse<TEnum>(value, true, out var parsed))
            return parsed;
        throw new ArgumentException($"Unsupported {field} value.");
    }

    private static CanvasSection MapCanvas(CanvasSectionDto section) => new()
    {
        Partners = section.Partners,
        Activities = section.Activities,
        Resources = section.Resources,
        ValueProposition = section.ValueProposition,
        Relationships = section.Relationships,
        Segments = section.Segments,
        Channels = section.Channels,
        Costs = section.Costs,
        Revenue = section.Revenue,
    };

    private static PlanSection MapPlan(PlanSectionDto section) => new()
    {
        Summary = section.Summary,
        Market = section.Market,
        Customers = section.Customers,
        Competitors = section.Competitors,
        Marketing = section.Marketing,
        Operations = section.Operations,
        Growth = section.Growth,
    };

    private static FinancialSection MapFinancials(FinancialSectionDto section) => new()
    {
        RevenueToDate = section.RevenueToDate,
        MonthlyRevenue = section.MonthlyRevenue,
        AnnualRevenue = section.AnnualRevenue,
        MonthlyExpenses = section.MonthlyExpenses,
        MonthlyNet = section.MonthlyNet,
        ExpectedRevenue = section.ExpectedRevenue,
        ExpectedExpenses = section.ExpectedExpenses,
        ExpectedGrowthPercent = section.ExpectedGrowthPercent,
        ExpectedProfit = section.ExpectedProfit,
    };

    private static TermsSection MapTerms(TermsSectionDto section) => new()
    {
        RequiredAmount = section.RequiredAmount,
        MinTicket = section.MinTicket,
        MaxTicket = section.MaxTicket,
        Purpose = section.Purpose,
        PreferredInvestorType = ParseOptionalEnum<InvestorType>(section.PreferredInvestorType, "preferred investor type"),
        PreferredExpertise = (ValueAdded)(section.PreferredExpertise ?? 0),
        Partnership = ParseOptionalEnum<PartnershipType>(section.Partnership, "partnership"),
        EquityPercent = section.EquityPercent,
        DurationMonths = section.DurationMonths,
        TermsNote = section.TermsNote,
        LastRoundValuation = section.LastRoundValuation,
        ReturnCapMultiple = section.ReturnCapMultiple,
    };
}
