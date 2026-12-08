using VenNext.Application.DTOs;

namespace VenNext.Application.Interfaces.Services;

public interface IReferenceDataService
{
    Task<ICollection<CategoryDto>> GetCategoriesAsync(CancellationToken ct = default);
    Task<ICollection<CountryDto>> GetCountriesAsync(CancellationToken ct = default);
}
