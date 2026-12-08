using VenNext.Application.DTOs;
using VenNext.Application.Interfaces.Repositories;
using VenNext.Application.Interfaces.Services;
using VenNext.Domain.Common;
using VenNext.Domain.Entities;
using VenNext.Domain.Enums;

namespace VenNext.Application.Services;

public class OfferService(
    IOfferRepository offerRepository,
    IStartupRepository startupRepository,
    IUserProfileRepository userProfileRepository,
    IDealRepository dealRepository) : IOfferService
{
    public async Task<OfferDto> CreateOfferAsync(CreateOfferRequest request, Guid investorId, CancellationToken ct = default)
    {
        var startup = await startupRepository.GetByIdAsync(request.StartupId, ct)
            ?? throw new KeyNotFoundException("Startup not found.");

        if (startup.Status != StartupStatus.Published)
            throw new InvalidOperationException("Cannot make an offer on a startup that is not published.");

        var investor = await userProfileRepository.GetByIdAsync(investorId, ct)
            ?? throw new KeyNotFoundException("Investor profile not found.");
        if (!Enum.TryParse<PartnershipType>(request.PartnershipType, out var partnershipType) ||
            partnershipType == PartnershipType.None ||
            !Enum.IsDefined(partnershipType))
            throw new InvalidOperationException("The selected partnership type is not supported.");

        var offer = new Offer
        {
            StartupId = request.StartupId,
            Startup = startup,
            InvestorId = investorId,
            Investor = investor,
            Status = OfferStatus.Pending,
            AwaitingParty = Party.Founder,
            CurrentVersion = 1,
            ExpiresOn = request.ExpiresOn,
            RowVersion = 0,
            Versions = new List<OfferVersion>
            {
                new OfferVersion
                {
                    VersionNumber = 1,
                    ProposedBy = Party.Investor,
                    Amount = request.Amount,
                    PartnershipType = partnershipType,
                    Percentage = request.Percentage,
                    DurationMonths = request.DurationMonths,
                    Conditions = request.Conditions is not null ? request.Conditions.ToList() : new List<string>(),
                    ValueAdded = (ValueAdded)request.ValueAdded,
                    Message = request.Message ?? string.Empty,
                }
            }
        };

        await offerRepository.AddAsync(offer, ct);
        await offerRepository.SaveChangesAsync(ct);

        return MapToDto(offer);
    }

    public async Task<OfferDto?> GetOfferAsync(Guid offerId, Guid userId, CancellationToken ct = default)
    {
        var offer = await offerRepository.GetWithVersionsAsync(offerId, ct);
        if (offer is null) return null;

        if (offer.InvestorId != userId && offer.Startup.OwnerId != userId)
            throw new UnauthorizedAccessException("You are not a party to this offer.");

        return MapToDto(offer);
    }

    public async Task<ICollection<OfferSummaryDto>> GetOffersForStartupAsync(Guid startupId, Guid userId, CancellationToken ct = default)
    {
        var startup = await startupRepository.GetWithDetailsAsync(startupId, ct);
        if (startup is null) throw new KeyNotFoundException("Startup not found.");

        if (startup.OwnerId != userId)
            throw new UnauthorizedAccessException("You do not own this startup.");

        var offers = await offerRepository.ByStartupAsync(startupId, ct);
        return offers.Select(MapSummary).ToList();
    }

    public async Task<ICollection<OfferSummaryDto>> GetOffersForInvestorAsync(Guid investorId, CancellationToken ct = default)
    {
        var offers = await offerRepository.ByInvestorAsync(investorId, ct);
        return offers.Select(MapSummary).ToList();
    }

    public async Task<OfferDto> RespondAsync(Guid offerId, RespondOfferRequest request, Guid userId, CancellationToken ct = default)
    {
        if (!Enum.IsDefined(request.Status) ||
            request.Status is OfferStatus.Pending or OfferStatus.Withdrawn or OfferStatus.Expired)
            throw new InvalidOperationException("The requested offer response is not supported.");

        var offer = await offerRepository.GetWithVersionsAsync(offerId, ct)
            ?? throw new KeyNotFoundException("Offer not found.");

        var user = await userProfileRepository.GetByIdAsync(userId, ct)
            ?? throw new KeyNotFoundException("User not found.");

        // Determine which party this user is
        bool isInvestor = offer.InvestorId == userId;
        bool isFounder = offer.Startup.OwnerId == userId;

        if (!isInvestor && !isFounder)
            throw new UnauthorizedAccessException("You are not a party to this offer.");

        var expectedParty = offer.AwaitingParty ?? Party.Founder;
        bool isInvestorTurn = expectedParty == Party.Investor;
        if ((isInvestor && !isInvestorTurn) || (!isInvestor && isInvestorTurn))
            throw new InvalidOperationException("It is not your turn to act on this offer.");

        PartnershipType? counterPartnershipType = null;
        if (request.PartnershipType is not null)
        {
            if (!Enum.TryParse<PartnershipType>(request.PartnershipType, out var parsedPartnershipType) ||
                parsedPartnershipType == PartnershipType.None ||
                !Enum.IsDefined(parsedPartnershipType))
                throw new InvalidOperationException("The selected partnership type is not supported.");
            counterPartnershipType = parsedPartnershipType;
        }

        offer.Status = request.Status;

        if (request.Status is OfferStatus.UnderNegotiation or OfferStatus.ChangesRequested)
        {
            offer.AwaitingParty = isInvestor ? Party.Founder : Party.Investor;
            offer.CurrentVersion++;
            offer.Versions.Add(new OfferVersion
            {
                VersionNumber = offer.CurrentVersion,
                ProposedBy = isInvestor ? Party.Investor : Party.Founder,
                Amount = request.Amount ?? offer.Versions.Last().Amount,
                PartnershipType = counterPartnershipType ?? offer.Versions.Last().PartnershipType,
                Percentage = request.Percentage ?? offer.Versions.Last().Percentage,
                DurationMonths = request.DurationMonths ?? offer.Versions.Last().DurationMonths,
                Conditions = request.Conditions is not null ? request.Conditions.ToList() : offer.Versions.Last().Conditions.ToList(),
                ValueAdded = request.ValueAdded is not null ? (ValueAdded)request.ValueAdded.Value : offer.Versions.Last().ValueAdded,
                Message = request.Message ?? string.Empty,
            });
        }
        else
        {
            offer.AwaitingParty = null; // closed
        }

        if (request.Status is OfferStatus.UnderNegotiation or OfferStatus.ChangesRequested or OfferStatus.Accepted)
        {
            var deal = await dealRepository.GetOrCreateAsync(offer.StartupId, offer.InvestorId, ct)
                ?? throw new InvalidOperationException("Deal room could not be created.");
            offer.DealId = deal.Id;
            offer.Deal = deal;
            deal.Status = request.Status == OfferStatus.Accepted
                ? DealStatus.Agreed
                : DealStatus.UnderNegotiation;
        }
        else if (offer.DealId is Guid existingDealId)
        {
            var deal = await dealRepository.GetDealRoomAsync(existingDealId, ct);
            if (deal is not null)
                deal.Status = DealStatus.Closed;
        }

        await offerRepository.SaveChangesAsync(ct);
        return MapToDto(offer);
    }

    public async Task WithdrawAsync(Guid offerId, Guid investorId, CancellationToken ct = default)
    {
        var offer = await offerRepository.GetByIdAsync(offerId, ct)
            ?? throw new KeyNotFoundException("Offer not found.");

        if (offer.InvestorId != investorId)
            throw new UnauthorizedAccessException("You are not the investor on this offer.");

        if (offer.Status is not (OfferStatus.Pending or OfferStatus.UnderNegotiation))
            throw new InvalidOperationException("Only open offers can be withdrawn.");

        offer.Status = OfferStatus.Withdrawn;
        offer.AwaitingParty = null;

        await offerRepository.SaveChangesAsync(ct);
    }

    private static OfferDto MapToDto(Offer o)
    {
        return new OfferDto(
            o.Id,
            o.Code,
            o.StartupId,
            o.Startup.Name,
            o.InvestorId,
            o.Investor.FullName,
            o.DealId,
            o.Deal?.Code,
            o.Status,
            o.AwaitingParty?.ToString(),
            o.CurrentVersion,
            o.ExpiresOn,
            o.RowVersion,
            o.Versions.OrderBy(v => v.VersionNumber).Select(v => new OfferVersionDto(
                v.VersionNumber,
                v.ProposedBy,
                v.ProposedBy == Party.Investor ? o.Investor.FullName : o.Startup.Owner.FullName,
                v.Amount,
                v.PartnershipType.ToString(),
                v.Percentage,
                v.DurationMonths,
                v.Conditions,
                (int)v.ValueAdded,
                v.Message,
                v.CreatedAt)).ToList());
    }

    private static OfferSummaryDto MapSummary(Offer offer)
    {
        var current = offer.Versions.OrderByDescending(version => version.VersionNumber).FirstOrDefault();
        return new OfferSummaryDto(
            offer.Id,
            offer.Code,
            offer.StartupId,
            offer.Startup.Name,
            offer.Status,
            offer.CreatedAt,
            offer.Investor.FullName,
            current?.Amount,
            current?.PartnershipType.ToString(),
            current?.Percentage,
            current is null ? null : (int)current.ValueAdded,
            offer.ExpiresOn,
            offer.DealId,
            current?.VersionNumber ?? 0,
            offer.AwaitingParty?.ToString());
    }
}
