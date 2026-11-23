namespace VenNext.Domain.Enums;

/// <summary>Role of a platform user. Admin accounts are never created through sign-up.</summary>
public enum UserRole
{
    Founder,
    Investor,
    Admin
}
