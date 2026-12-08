using VenNext.Application.DTOs;
using VenNext.Application.Interfaces.Repositories;
using VenNext.Application.Interfaces.Services;

namespace VenNext.Application.Services;

public class ReferenceDataService(
    ICategoryRepository categoryRepository,
    ICountryRepository countryRepository) : IReferenceDataService
{
    public async Task<ICollection<CategoryDto>> GetCategoriesAsync(CancellationToken ct = default)
    {
        var categories = await categoryRepository.GetAllAsync(ct);
        return categories.Select(c => new CategoryDto(c.Id, c.Name, c.IsActive)).ToList();
    }

    public async Task<ICollection<CountryDto>> GetCountriesAsync(CancellationToken ct = default)
    {
        var countries = await countryRepository.GetAllAsync(ct);
        return countries.Select(c => new CountryDto(c.Id, c.Code, c.Name, c.IsActive)).ToList();
    }
}
