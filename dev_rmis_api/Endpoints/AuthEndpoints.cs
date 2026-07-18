using DevRmisApi.Auth;
using DevRmisApi.Data;
using DevRmisApi.Models;
using Microsoft.EntityFrameworkCore;

namespace DevRmisApi.Endpoints;

public static class AuthEndpoints
{
    public static void MapAuthEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/v1/auth");

        group.MapPost("/login", async (LoginRequest req, RmisDbContext db, TokenService tokens) =>
        {
            var user = await db.Users
                .Include(u => u.Department)
                .FirstOrDefaultAsync(u => u.Email == req.Email);

            if (user is null || !user.IsActive || !BCrypt.Net.BCrypt.Verify(req.Password, user.PasswordHash))
                return Results.Problem(statusCode: 401, title: "Invalid credentials",
                    detail: "อีเมลหรือรหัสผ่านไม่ถูกต้อง หรือบัญชีถูกปิดใช้งาน");

            var token = tokens.CreateToken(user);
            return Results.Ok(new LoginResponse(token, user.ToDto()));
        });

        group.MapGet("/me", async (System.Security.Claims.ClaimsPrincipal principal, RmisDbContext db) =>
        {
            var user = await db.Users.Include(u => u.Department)
                .FirstOrDefaultAsync(u => u.Id == principal.GetUserId());
            return user is null ? Results.NotFound() : Results.Ok(user.ToDto());
        }).RequireAuthorization();
    }
}
