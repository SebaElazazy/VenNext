using System.Net.Http.Json;
using System.Text.Json;

namespace VenNext.Api.Services;

public sealed class SupabaseStorageSigner(IConfiguration configuration)
{
    private static readonly HttpClient StorageClient = new();

    public async Task<string> CreateSignedUrlAsync(string bucket, string path, CancellationToken ct = default)
    {
        var supabaseUrl = configuration["Supabase:Url"]
            ?? throw new InvalidOperationException("Supabase:Url is not configured.");
        var serviceKey = configuration["Supabase:ServiceRoleKey"]
            ?? throw new InvalidOperationException("Supabase:ServiceRoleKey is not configured for private file signing.");
        var encodedPath = string.Join("/", path.Split('/').Select(Uri.EscapeDataString));
        using var request = new HttpRequestMessage(
            HttpMethod.Post,
            $"{supabaseUrl.TrimEnd('/')}/storage/v1/object/sign/{Uri.EscapeDataString(bucket)}/{encodedPath}")
        {
            Content = JsonContent.Create(new { expiresIn = 300 })
        };
        request.Headers.TryAddWithoutValidation("apikey", serviceKey);
        request.Headers.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", serviceKey);

        using var response = await StorageClient.SendAsync(request, ct);
        if (!response.IsSuccessStatusCode)
            throw new InvalidOperationException("Supabase could not create a signed download URL.");

        var payload = await response.Content.ReadFromJsonAsync<JsonElement>(cancellationToken: ct);
        if (!payload.TryGetProperty("signedURL", out var signedUrlValue) ||
            signedUrlValue.ValueKind != JsonValueKind.String ||
            string.IsNullOrWhiteSpace(signedUrlValue.GetString()))
            throw new InvalidOperationException("Supabase returned an invalid signed download URL.");
        var signedUrl = signedUrlValue.GetString()!;
        if (Uri.TryCreate(signedUrl, UriKind.Absolute, out var absoluteUrl))
        {
            if (!string.Equals(absoluteUrl.Host, new Uri(supabaseUrl).Host, StringComparison.OrdinalIgnoreCase))
                throw new InvalidOperationException("Supabase returned a signed URL for an unexpected host.");
            return absoluteUrl.ToString();
        }

        var relativePath = signedUrl.TrimStart('/');
        if (!relativePath.StartsWith("storage/v1/", StringComparison.Ordinal))
            relativePath = $"storage/v1/{relativePath}";
        return new Uri(new Uri($"{supabaseUrl.TrimEnd('/')}/"), relativePath).ToString();
    }
}
