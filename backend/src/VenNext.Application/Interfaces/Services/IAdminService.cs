using VenNext.Application.DTOs;

namespace VenNext.Application.Interfaces.Services;

public interface IAdminService
{
    Task<ICollection<ReportDto>> GetReportsAsync(CancellationToken ct = default);
    Task ResolveReportAsync(Guid reportId, ResolveReportRequest request, Guid adminId, CancellationToken ct = default);
    Task<ICollection<CategoryDto>> GetCategoriesAsync(CancellationToken ct = default);
    Task<CategoryDto> CreateCategoryAsync(CategoryUpsertRequest request, CancellationToken ct = default);
    Task<CategoryDto?> UpdateCategoryAsync(int id, CategoryUpsertRequest request, CancellationToken ct = default);
    Task<bool> DeleteCategoryAsync(int id, CancellationToken ct = default);
    Task ReviewStartupAsync(Guid startupId, ReviewStartupRequest request, Guid adminId, CancellationToken ct = default);
}
