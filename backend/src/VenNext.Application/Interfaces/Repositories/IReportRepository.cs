using VenNext.Domain.Entities;

namespace VenNext.Application.Interfaces.Repositories;

public interface IReportRepository : IRepository<Report, Guid>
{
    Task<ICollection<Report>> GetAllAsync(CancellationToken ct = default);
}
