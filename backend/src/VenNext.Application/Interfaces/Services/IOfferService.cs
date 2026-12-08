using VenNext.Application.DTOs;
using VenNext.Domain.Enums;

namespace VenNext.Application.Interfaces.Services;

public interface IOfferService
{
    Task<OfferDto> CreateOfferAsync(CreateOfferRequest request, Guid investorId, CancellationToken ct = default);
    Task<OfferDto?> GetOfferAsync(Guid offerId, Guid userId, CancellationToken ct = default);
    Task<ICollection<OfferSummaryDto>> GetOffersForStartupAsync(Guid startupId, Guid userId, CancellationToken ct = default);
    Task<ICollection<OfferSummaryDto>> GetOffersForInvestorAsync(Guid investorId, CancellationToken ct = default);
    Task<OfferDto> RespondAsync(Guid offerId, RespondOfferRequest request, Guid userId, CancellationToken ct = default);
    Task WithdrawAsync(Guid offerId, Guid investorId, CancellationToken ct = default);
}
