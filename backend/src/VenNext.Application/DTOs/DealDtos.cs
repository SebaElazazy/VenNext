using VenNext.Domain.Enums;

namespace VenNext.Application.DTOs;

public sealed record DealDto(
    Guid Id,
    string Code,
    Guid StartupId,
    string StartupName,
    Guid InvestorId,
    string InvestorName,
    DealStatus Status,
    DateTime CreatedAt,
    ICollection<DealMessageDto> Messages,
    ICollection<DealEventDto> Events,
    ICollection<DealFileDto> Files,
    ICollection<MeetingDto> Meetings,
    OfferDto? CurrentOffer = null,
    string? StartupOwnerName = null);

public sealed record DealMessageDto(
    Guid Id,
    Guid SenderId,
    string SenderName,
    string Text,
    DateTime CreatedAt);

public sealed record CreateDealMessageRequest(string Text);

public sealed record DealEventDto(
    Guid Id,
    DealEventKind Kind,
    string Title,
    string Body,
    Guid? ActorId,
    string? ActorName,
    DateTime CreatedAt);

public sealed record DealFileDto(
    Guid Id,
    Guid FileId,
    string FileName,
    string ContentType,
    long SizeBytes,
    string UploadedByName,
    FileVisibility Visibility,
    DateTime CreatedAt);

public sealed record CreateDealFileRequest(Guid FileId);

public sealed record MeetingDto(
    Guid Id,
    string Title,
    string Agenda,
    MeetingStatus Status,
    DateTime? ConfirmedStartsAt,
    int DurationMinutes,
    string? VideoLink,
    string? Notes,
    string RequestedByName,
    ICollection<MeetingSlotDto> Slots);

public sealed record MeetingSlotDto(Guid Id, DateTime StartsAt);

public sealed record CreateMeetingRequest(
    string Title,
    string Agenda,
    int DurationMinutes,
    ICollection<DateTime> ProposedSlots);
