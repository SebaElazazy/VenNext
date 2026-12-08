using VenNext.Application.DTOs;

namespace VenNext.Application.Interfaces.Services;

public interface IDealService
{
    Task<ICollection<DealDto>> GetDealsForUserAsync(Guid userId, CancellationToken ct = default);
    Task<DealDto?> GetDealAsync(Guid dealId, Guid userId, CancellationToken ct = default);
    Task<DealMessageDto> AddMessageAsync(Guid dealId, CreateDealMessageRequest request, Guid senderId, CancellationToken ct = default);
    Task<DealFileDto> AddFileAsync(Guid dealId, CreateDealFileRequest request, Guid uploaderId, CancellationToken ct = default);
    Task<FileAssetDto> GetDealFileAssetAsync(Guid dealId, Guid fileId, Guid userId, CancellationToken ct = default);
    Task<MeetingDto> CreateMeetingAsync(Guid dealId, CreateMeetingRequest request, Guid requestedById, CancellationToken ct = default);
    Task<MeetingDto> ConfirmMeetingAsync(Guid meetingId, Guid slotId, Guid userId, CancellationToken ct = default);
}
