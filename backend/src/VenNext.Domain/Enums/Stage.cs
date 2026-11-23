namespace VenNext.Domain.Enums;

/// <summary>Business stage. Flags: a startup holds ONE value, an investor profile holds a SET of preferred stages.</summary>
[Flags]
public enum Stage
{
    None = 0,
    PreSeed = 1,
    Seed = 2,
    SeriesA = 4,
    Growth = 8
}
