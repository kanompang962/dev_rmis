using System.Security.Claims;
using DevRmisApi.Models;

namespace DevRmisApi.Auth;

public static class ClaimsExtensions
{
    public static int GetUserId(this ClaimsPrincipal user) =>
        int.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)
                  ?? user.FindFirstValue(System.IdentityModel.Tokens.Jwt.JwtRegisteredClaimNames.Sub)
                  ?? throw new InvalidOperationException("Missing user id claim"));

    public static int? GetDepartmentId(this ClaimsPrincipal user) =>
        int.TryParse(user.FindFirstValue("department_id"), out var id) ? id : null;

    public static UserRole GetRole(this ClaimsPrincipal user) =>
        Enum.TryParse<UserRole>(user.FindFirstValue(ClaimTypes.Role), out var r) ? r : UserRole.Staff;
}
