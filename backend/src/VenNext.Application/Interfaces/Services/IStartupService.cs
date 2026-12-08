using VenNext.Application.DTOs;
using VenNext.Domain.Enums;

namespace VenNext.Application.Interfaces.Services;

public interface IStartupService
{
    Task<ICollection<StartupListItem>> GetStartupsAsync(
        StartupStatus? status,
        int? categoryId,
        int? countryId,
        string? stage,
        bool publishedOnly,
        CancellationToken ct = default);

    Task<ICollection<StartupDto>> GetOwnedStartupsAsync(Guid ownerId, CancellationToken ct = default);
    Task<StartupDto?> GetStartupAsync(Guid id, CancellationToken ct = default);
    Task RecordInvestorViewAsync(Guid startupId, Guid investorId, CancellationToken ct = default);
    Task<StartupDto> CreateStartupAsync(CreateStartupRequest request, Guid ownerId, CancellationToken ct = default);
    Task<StartupDto> UpdateStartupAsync(Guid id, UpdateStartupRequest request, Guid userId, CancellationToken ct = default);
    Task SubmitForReviewAsync(Guid id, Guid userId, CancellationToken ct = default);
    Task ReviewStartupAsync(Guid id, ReviewStartupRequest request, Guid adminId, CancellationToken ct = default);
}
