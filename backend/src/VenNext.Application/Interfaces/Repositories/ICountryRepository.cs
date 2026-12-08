using VenNext.Domain.Entities;

namespace VenNext.Application.Interfaces.Repositories;

public interface ICountryRepository
{
    Task<ICollection<Country>> GetAllAsync(CancellationToken ct = default);
    Task<Country?> GetByIdAsync(int id, CancellationToken ct = default);
}
