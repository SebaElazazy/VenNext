namespace VenNext.Application.Common;

public static class OwnedFilePath
{
    private static readonly string[] Folders = ["profiles", "startups", "deals"];

    public static bool IsOwned(string path, Guid userId) =>
        Folders.Any(folder => IsOwnedInFolder(path, folder, userId));

    public static bool IsOwnedInFolder(string path, string folder, Guid userId)
    {
        var parts = path.Split('/');
        if (parts.Length != 3)
            return false;

        var userSegment = userId.ToString();
        var ownsPath = (parts[0] == userSegment && parts[1] == folder) ||
            (parts[0] == folder && parts[1] == userSegment);

        return ownsPath &&
            parts[2].Length > 0 &&
            parts[2].All(character => char.IsAsciiLetterOrDigit(character) || character is '_' or '-' or '.');
    }
}
