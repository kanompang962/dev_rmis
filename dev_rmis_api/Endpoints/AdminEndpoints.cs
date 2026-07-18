using DevRmisApi.Data;
using DevRmisApi.Models;
using Microsoft.EntityFrameworkCore;

namespace DevRmisApi.Endpoints;

public static class AdminEndpoints
{
    public static void MapMasterDataEndpoints(this IEndpointRouteBuilder app)
    {
        // Categories & departments: read for any authenticated user, write for Admin.
        MapNamed<RiskCategory>(app, "/api/v1/categories",
            db => db.RiskCategories, name => new RiskCategory { Name = name });
        MapNamed<Department>(app, "/api/v1/departments",
            db => db.Departments, name => new Department { Name = name });

        MapUserEndpoints(app);
    }

    private static void MapNamed<T>(
        IEndpointRouteBuilder app, string prefix,
        Func<RmisDbContext, DbSet<T>> set, Func<string, T> create) where T : class
    {
        var group = app.MapGroup(prefix).RequireAuthorization();

        group.MapGet("/", async (RmisDbContext db) =>
        {
            var items = await set(db)
                .OrderBy(e => EF.Property<string>(e, "Name"))
                .Select(e => new NamedDto(EF.Property<int>(e, "Id"), EF.Property<string>(e, "Name")))
                .ToListAsync();
            return Results.Ok(items);
        });

        var admin = app.MapGroup(prefix).RequireAuthorization("AdminOnly");

        admin.MapPost("/", async (NameRequest req, RmisDbContext db) =>
        {
            if (string.IsNullOrWhiteSpace(req.Name))
                return Results.Problem(statusCode: 400, title: "Validation", detail: "ต้องระบุชื่อ");
            var entity = create(req.Name.Trim());
            set(db).Add(entity);
            await db.SaveChangesAsync();
            return Results.Created(prefix, ToNamedDto(entity));
        });

        admin.MapPut("/{id:int}", async (int id, NameRequest req, RmisDbContext db) =>
        {
            var entity = await set(db).FindAsync(id);
            if (entity is null) return Results.NotFound();
            if (string.IsNullOrWhiteSpace(req.Name))
                return Results.Problem(statusCode: 400, title: "Validation", detail: "ต้องระบุชื่อ");
            // Both entities expose a Name property.
            typeof(T).GetProperty("Name")!.SetValue(entity, req.Name.Trim());
            await db.SaveChangesAsync();
            return Results.Ok(ToNamedDto(entity));
        });

        admin.MapDelete("/{id:int}", async (int id, RmisDbContext db) =>
        {
            var entity = await set(db).FindAsync(id);
            if (entity is null) return Results.NotFound();
            set(db).Remove(entity);
            try
            {
                await db.SaveChangesAsync();
            }
            catch (DbUpdateException)
            {
                return Results.Problem(statusCode: 409, title: "In use",
                    detail: "ลบไม่ได้เพราะมีรายการความเสี่ยงอ้างอิงอยู่");
            }
            return Results.NoContent();
        });
    }

    private static NamedDto ToNamedDto<T>(T entity) where T : class =>
        new((int)typeof(T).GetProperty("Id")!.GetValue(entity)!,
            (string)typeof(T).GetProperty("Name")!.GetValue(entity)!);

    private static void MapUserEndpoints(IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/v1/users").RequireAuthorization("AdminOnly");

        group.MapGet("/", async (RmisDbContext db) =>
        {
            var users = await db.Users.Include(u => u.Department)
                .OrderBy(u => u.FullName)
                .Select(u => u.ToDto()).ToListAsync();
            return Results.Ok(users);
        });

        group.MapPost("/", async (CreateUserRequest req, RmisDbContext db) =>
        {
            if (string.IsNullOrWhiteSpace(req.Email) || string.IsNullOrWhiteSpace(req.Password))
                return Results.Problem(statusCode: 400, title: "Validation", detail: "ต้องระบุอีเมลและรหัสผ่าน");
            if (await db.Users.AnyAsync(u => u.Email == req.Email))
                return Results.Problem(statusCode: 409, title: "Duplicate", detail: "อีเมลนี้ถูกใช้แล้ว");

            var user = new User
            {
                Email = req.Email.Trim(),
                FullName = req.FullName.Trim(),
                Role = req.Role,
                DepartmentId = req.DepartmentId,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.Password),
                IsActive = true
            };
            db.Users.Add(user);
            await db.SaveChangesAsync();
            var created = await db.Users.Include(u => u.Department).FirstAsync(u => u.Id == user.Id);
            return Results.Created($"/api/v1/users/{user.Id}", created.ToDto());
        });

        group.MapPut("/{id:int}", async (int id, UpdateUserRequest req, RmisDbContext db) =>
        {
            var user = await db.Users.Include(u => u.Department).FirstOrDefaultAsync(u => u.Id == id);
            if (user is null) return Results.NotFound();
            user.FullName = req.FullName.Trim();
            user.Role = req.Role;
            user.DepartmentId = req.DepartmentId;
            user.IsActive = req.IsActive;
            await db.SaveChangesAsync();
            return Results.Ok(user.ToDto());
        });
    }
}
