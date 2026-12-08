using VenNext.Application.DTOs;
using VenNext.Application.Common;
using VenNext.Application.Interfaces.Repositories;
using VenNext.Application.Interfaces.Services;
using VenNext.Domain.Entities;
using VenNext.Domain.Enums;

namespace VenNext.Application.Services;

public class DealService(
    IDealRepository dealRepository,
    IUserProfileRepository userProfileRepository) : IDealService
{
    public async Task<ICollection<DealDto>> GetDealsForUserAsync(Guid userId, CancellationToken ct = default)
    {
        var deals = await dealRepository.ListForUserAsync(userId, ct);
        var result = new List<DealDto>(deals.Count);
        foreach (var deal in deals)
        {
            var detail = await GetDealAsync(deal.Id, userId, ct);
            if (detail is not null)
                result.Add(detail);
        }
        return result;
    }

    public async Task<DealDto?> GetDealAsync(Guid dealId, Guid userId, CancellationToken ct = default)
    {
        var deal = await dealRepository.GetDealRoomAsync(dealId, ct);
        if (deal is null)
            return null;

        // Only the two parties can see the deal room
        if (deal.Startup.OwnerId != userId && deal.InvestorId != userId)
            return null;

        var startupOwner = await userProfileRepository.GetByIdAsync(deal.Startup.OwnerId, ct);
        var investor = await userProfileRepository.GetByIdAsync(deal.InvestorId, ct);

        // Load sender names for messages
        var senderIds = deal.Messages.Select(m => m.SenderId).Distinct().ToList();
        var senders = new Dictionary<Guid, string>();
        foreach (var sid in senderIds)
        {
            var s = await userProfileRepository.GetByIdAsync(sid, ct);
            senders[sid] = s?.FullName ?? string.Empty;
        }

        // Load actor names for events
        var actorIds = deal.Events.Where(e => e.ActorId is not null).Select(e => e.ActorId!.Value).Distinct().ToList();
        var actors = new Dictionary<Guid, string>();
        foreach (var aid in actorIds)
        {
            var a = await userProfileRepository.GetByIdAsync(aid, ct);
            actors[aid] = a?.FullName ?? string.Empty;
        }

        // Load uploaded-by names for files
        var uploaderIds = deal.Files.Select(f => f.UploadedById).Distinct().ToList();
        var uploaders = new Dictionary<Guid, string>();
        foreach (var uid in uploaderIds)
        {
            var u = await userProfileRepository.GetByIdAsync(uid, ct);
            uploaders[uid] = u?.FullName ?? string.Empty;
        }

        // Load requester names for meetings
        var requesterIds = deal.Meetings.Select(m => m.RequestedById).Distinct().ToList();
        var requesters = new Dictionary<Guid, string>();
        foreach (var rid in requesterIds)
        {
            var r = await userProfileRepository.GetByIdAsync(rid, ct);
            requesters[rid] = r?.FullName ?? string.Empty;
        }

        return new DealDto(
            deal.Id,
            deal.Code,
            deal.StartupId,
            deal.Startup.Name,
            deal.InvestorId,
            investor?.FullName ?? string.Empty,
            deal.Status,
            deal.CreatedAt,
            deal.Messages.Select(m => new DealMessageDto(
                m.Id, m.SenderId,
                senders.TryGetValue(m.SenderId, out var sn) ? sn : string.Empty,
                m.Text, m.CreatedAt)).ToList(),
            deal.Events.Select(e => new DealEventDto(
                e.Id, e.Kind, e.Title, e.Body, e.ActorId,
                e.ActorId is not null && actors.TryGetValue(e.ActorId.Value, out var an) ? an : null,
                e.CreatedAt)).ToList(),
            deal.Files
                .Where(file => file.Visibility == FileVisibility.BothParties || file.UploadedById == userId)
                .Select(f => new DealFileDto(
                f.Id, f.FileId, f.File.OriginalName, f.File.ContentType, f.File.SizeBytes,
                uploaders.TryGetValue(f.UploadedById, out var un) ? un : string.Empty,
                f.Visibility, f.CreatedAt)).ToList(),
            deal.Meetings.Select(m => new MeetingDto(
                m.Id, m.Title, m.Agenda, m.Status, m.ConfirmedStartsAt, m.DurationMinutes,
                m.VideoLink, m.Notes,
                requesters.TryGetValue(m.RequestedById, out var rn) ? rn : string.Empty,
                m.Slots.Select(s => new MeetingSlotDto(s.Id, s.StartsAt)).ToList())).ToList(),
            deal.Offers
                .OrderByDescending(o => o.UpdatedAt)
                .Select(MapOffer)
                .FirstOrDefault(),
            startupOwner?.FullName);
    }

    public async Task<DealMessageDto> AddMessageAsync(Guid dealId, CreateDealMessageRequest request, Guid senderId, CancellationToken ct = default)
    {
        var deal = await dealRepository.GetDealRoomAsync(dealId, ct)
            ?? throw new KeyNotFoundException("Deal not found.");

        if (deal.Startup.OwnerId != senderId && deal.InvestorId != senderId)
            throw new UnauthorizedAccessException("You are not a party to this deal.");

        var sender = await userProfileRepository.GetByIdAsync(senderId, ct)
            ?? throw new KeyNotFoundException("Sender not found.");

        var message = new DealMessage
        {
            DealId = dealId,
            SenderId = senderId,
            Text = request.Text,
        };

        deal.Messages.Add(message);
        await dealRepository.SaveChangesAsync(ct);

        return new DealMessageDto(message.Id, senderId, sender.FullName, request.Text, message.CreatedAt);
    }

    public async Task<DealFileDto> AddFileAsync(Guid dealId, CreateDealFileRequest request, Guid uploaderId, CancellationToken ct = default)
    {
        var deal = await dealRepository.GetDealRoomAsync(dealId, ct)
            ?? throw new KeyNotFoundException("Deal not found.");
        if (deal.Startup.OwnerId != uploaderId && deal.InvestorId != uploaderId)
            throw new UnauthorizedAccessException("You are not a party to this deal.");

        var asset = await userProfileRepository.GetFileAssetByIdAsync(request.FileId, ct)
            ?? throw new KeyNotFoundException("File not found.");
        ValidateDealFile(asset, uploaderId);
        var uploader = await userProfileRepository.GetByIdAsync(uploaderId, ct)
            ?? throw new KeyNotFoundException("Uploader not found.");

        var existing = deal.Files.FirstOrDefault(file => file.FileId == asset.Id);
        if (existing is not null)
            return MapDealFile(existing, uploader.FullName);

        var dealFile = new DealFile
        {
            DealId = dealId,
            Deal = deal,
            FileId = asset.Id,
            File = asset,
            UploadedById = uploaderId,
            Visibility = FileVisibility.BothParties,
        };
        deal.Files.Add(dealFile);
        await dealRepository.SaveChangesAsync(ct);

        return MapDealFile(dealFile, uploader.FullName);
    }

    public async Task<FileAssetDto> GetDealFileAssetAsync(Guid dealId, Guid fileId, Guid userId, CancellationToken ct = default)
    {
        var deal = await dealRepository.GetDealRoomAsync(dealId, ct)
            ?? throw new KeyNotFoundException("Deal not found.");
        if (deal.Startup.OwnerId != userId && deal.InvestorId != userId)
            throw new UnauthorizedAccessException("You are not a party to this deal.");

        var dealFile = deal.Files.FirstOrDefault(file => file.FileId == fileId)
            ?? throw new KeyNotFoundException("File not found in this deal.");
        if (dealFile.Visibility == FileVisibility.UploaderOnly && dealFile.UploadedById != userId)
            throw new UnauthorizedAccessException("You are not authorized to access this file.");

        ValidateDealFile(dealFile.File, dealFile.UploadedById);
        var asset = dealFile.File;
        return new FileAssetDto(asset.Id, asset.OwnerId, asset.Bucket, asset.Path,
            asset.OriginalName, asset.ContentType, asset.SizeBytes);
    }

    public async Task<MeetingDto> CreateMeetingAsync(Guid dealId, CreateMeetingRequest request, Guid requestedById, CancellationToken ct = default)
    {
        var deal = await dealRepository.GetDealRoomAsync(dealId, ct)
            ?? throw new KeyNotFoundException("Deal not found.");

        if (deal.Startup.OwnerId != requestedById && deal.InvestorId != requestedById)
            throw new UnauthorizedAccessException("You are not a party to this deal.");

        var requester = await userProfileRepository.GetByIdAsync(requestedById, ct)
            ?? throw new KeyNotFoundException("User not found.");

        var meeting = new Meeting
        {
            DealId = dealId,
            RequestedById = requestedById,
            Title = request.Title,
            Agenda = request.Agenda,
            DurationMinutes = request.DurationMinutes,
            Status = MeetingStatus.Requested,
            Slots = request.ProposedSlots.Select(startsAt => new MeetingSlot { StartsAt = startsAt }).ToList(),
        };

        deal.Meetings.Add(meeting);
        await dealRepository.SaveChangesAsync(ct);

        return MapToDto(meeting, requester.FullName);
    }

    public async Task<MeetingDto> ConfirmMeetingAsync(Guid meetingId, Guid slotId, Guid userId, CancellationToken ct = default)
    {
        var meeting = await dealRepository.GetMeetingAsync(meetingId, ct)
            ?? throw new KeyNotFoundException("Meeting not found.");

        var deal = meeting.Deal;
        if (deal.Startup.OwnerId != userId && deal.InvestorId != userId)
            throw new UnauthorizedAccessException("You are not a party to this deal.");

        var slot = meeting.Slots.FirstOrDefault(s => s.Id == slotId)
            ?? throw new KeyNotFoundException("Slot not found.");

        meeting.Status = MeetingStatus.Confirmed;
        meeting.ConfirmedStartsAt = slot.StartsAt;

        // Cancel other slots
        foreach (var other in meeting.Slots.Where(s => s.Id != slotId).ToList())
        {
            meeting.Slots.Remove(other);
        }

        await dealRepository.SaveChangesAsync(ct);

        var requester = await userProfileRepository.GetByIdAsync(meeting.RequestedById, ct)
            ?? throw new KeyNotFoundException("Requester not found.");

        return MapToDto(meeting, requester.FullName);
    }

    private static MeetingDto MapToDto(Meeting m, string requestedByName)
    {
        return new MeetingDto(
            m.Id, m.Title, m.Agenda, m.Status, m.ConfirmedStartsAt, m.DurationMinutes,
            m.VideoLink, m.Notes, requestedByName,
            m.Slots.Select(s => new MeetingSlotDto(s.Id, s.StartsAt)).ToList());
    }

    private static OfferDto MapOffer(Offer offer)
    {
        return new OfferDto(
            offer.Id,
            offer.Code,
            offer.StartupId,
            offer.Startup.Name,
            offer.InvestorId,
            offer.Investor.FullName,
            offer.DealId,
            null,
            offer.Status,
            offer.AwaitingParty?.ToString(),
            offer.CurrentVersion,
            offer.ExpiresOn,
            offer.RowVersion,
            offer.Versions.OrderBy(version => version.VersionNumber).Select(version => new OfferVersionDto(
                version.VersionNumber,
                version.ProposedBy,
                version.ProposedBy == Party.Investor ? offer.Investor.FullName : offer.Startup.Owner.FullName,
                version.Amount,
                version.PartnershipType.ToString(),
                version.Percentage,
                version.DurationMonths,
                version.Conditions,
                (int)version.ValueAdded,
                version.Message,
                version.CreatedAt)).ToList());
    }

    private static DealFileDto MapDealFile(DealFile file, string uploadedByName) =>
        new(file.Id, file.FileId, file.File.OriginalName, file.File.ContentType, file.File.SizeBytes,
            uploadedByName, file.Visibility, file.CreatedAt);

    private static void ValidateDealFile(FileAsset asset, Guid ownerId)
    {
        if (asset.OwnerId != ownerId ||
            asset.Bucket != "vennext-files" ||
            !OwnedFilePath.IsOwnedInFolder(asset.Path, "deals", ownerId) ||
            asset.SizeBytes <= 0 ||
            asset.SizeBytes > 20L * 1024 * 1024)
            throw new UnauthorizedAccessException("The selected file is not owned by the authenticated user.");

        if (!IsSupportedDealFileType(asset.ContentType))
            throw new UnauthorizedAccessException("The selected file type cannot be shared in this deal.");
    }

    private static bool IsSupportedDealFileType(string contentType) =>
        contentType.Equals("application/pdf", StringComparison.OrdinalIgnoreCase);
}
