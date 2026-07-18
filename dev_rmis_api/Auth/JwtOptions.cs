namespace DevRmisApi.Auth;

public class JwtOptions
{
    public string Issuer { get; set; } = "dev-rmis";
    public string Audience { get; set; } = "dev-rmis";
    public string Secret { get; set; } = string.Empty;
    public int ExpiryMinutes { get; set; } = 480;
}
