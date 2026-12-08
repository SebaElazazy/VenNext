using VenNext.Application.DTOs;
using VenNext.Application.Interfaces.Repositories;
using VenNext.Application.Interfaces.Services;
using VenNext.Domain.Entities;
using VenNext.Domain.Enums;

namespace VenNext.Application.Services;

public class AdminService(
    ICategoryRepository categoryRepository,
    IReportRepository reportRepository,
    IStartupRepository startupRepository) : IAdminService
{
    public async Task<ICollection<ReportDto>> GetReportsAsync(CancellationToken ct = default)
    {
        var reports = await reportRepository.GetAllAsync(ct);
        return reports.Select(r => new ReportDto(
            r.Id, r.ReporterId, string.Empty, r.TargetType, r.TargetId,
            r.Reason, r.Status, r.ResolutionNote, r.CreatedAt)).ToList();
    }

    public async Task ResolveReportAsync(Guid reportId, ResolveReportRequest request, Guid adminId, CancellationToken ct = default)
    {
        var report = await reportRepository.GetByIdAsync(reportId, ct)
            ?? throw new KeyNotFoundException("Report not found.");

        report.Status = request.Status;
        report.ResolutionNote = request.ResolutionNote;
        report.ResolvedById = adminId;
        report.ResolvedAt = DateTime.UtcNow;

        await reportRepository.SaveChangesAsync(ct);
    }

    public async Task<ICollection<CategoryDto>> GetCategoriesAsync(CancellationToken ct = default)
    {
        var categories = await categoryRepository.GetAllAsync(ct);
        return categories.Select(c => new CategoryDto(c.Id, c.Name, c.IsActive)).ToList();
    }

    public async Task<CategoryDto> CreateCategoryAsync(CategoryUpsertRequest request, CancellationToken ct = default)
    {
        var category = new Category { Name = request.Name, IsActive = true };
        await categoryRepository.AddAsync(category, ct);
        await categoryRepository.SaveChangesAsync(ct);
        return new CategoryDto(category.Id, category.Name, category.IsActive);
    }

    public async Task<CategoryDto?> UpdateCategoryAsync(int id, CategoryUpsertRequest request, CancellationToken ct = default)
    {
        var category = await categoryRepository.GetByIdAsync(id, ct);
        if (category is null)
            return null;

        category.Name = request.Name;
        await categoryRepository.SaveChangesAsync(ct);
        return new CategoryDto(category.Id, category.Name, category.IsActive);
    }

    public async Task<bool> DeleteCategoryAsync(int id, CancellationToken ct = default)
    {
        var category = await categoryRepository.GetByIdAsync(id, ct);
        if (category is null)
            return false;

        categoryRepository.Remove(category);
        await categoryRepository.SaveChangesAsync(ct);
        return true;
    }

    public async Task ReviewStartupAsync(Guid startupId, ReviewStartupRequest request, Guid adminId, CancellationToken ct = default)
    {
        var startup = await startupRepository.GetByIdAsync(startupId, ct)
            ?? throw new KeyNotFoundException("Startup not found.");

        startup.Status = request.Status;
        startup.ReviewNote = request.ReviewNote;

        if (request.Status == StartupStatus.Published)
            startup.PublishedAt = DateTime.UtcNow;

        await startupRepository.SaveChangesAsync(ct);
    }
}
