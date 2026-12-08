namespace VenNext.Application.Common;

/// <summary>Thrown by an application service when an optimistic concurrency check fails (the row version changed).</summary>
public sealed class ConcurrencyException : Exception
{
    public ConcurrencyException() : base("The record was changed by another user. Reload it and try again.") { }
    public ConcurrencyException(string message) : base(message) { }
}
