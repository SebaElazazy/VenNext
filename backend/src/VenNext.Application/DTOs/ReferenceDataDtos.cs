namespace VenNext.Application.DTOs;

public sealed record CategoryDto(int Id, string Name, bool IsActive);
public sealed record CountryDto(int Id, string Code, string Name, bool IsActive);
