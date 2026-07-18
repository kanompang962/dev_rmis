using DevRmisApi.Models;
using Microsoft.EntityFrameworkCore;

namespace DevRmisApi.Data;

public static class DbSeeder
{
    // Seeds master data and one user per role for development.
    // Default password for all seeded users: "Password123!"
    public static async Task SeedAsync(RmisDbContext db)
    {
        await db.Database.MigrateAsync();

        if (!await db.Departments.AnyAsync())
        {
            db.Departments.AddRange(
                new Department { Name = "ฝ่ายการเงิน" },
                new Department { Name = "ฝ่ายปฏิบัติการ" },
                new Department { Name = "ฝ่ายเทคโนโลยีสารสนเทศ" });
            await db.SaveChangesAsync();
        }

        if (!await db.RiskCategories.AnyAsync())
        {
            db.RiskCategories.AddRange(
                new RiskCategory { Name = "การเงิน (Financial)" },
                new RiskCategory { Name = "ปฏิบัติการ (Operational)" },
                new RiskCategory { Name = "กลยุทธ์ (Strategic)" },
                new RiskCategory { Name = "การปฏิบัติตามกฎเกณฑ์ (Compliance)" });
            await db.SaveChangesAsync();
        }

        if (!await db.Users.AnyAsync())
        {
            var itDept = await db.Departments.FirstAsync(d => d.Name == "ฝ่ายเทคโนโลยีสารสนเทศ");
            var opsDept = await db.Departments.FirstAsync(d => d.Name == "ฝ่ายปฏิบัติการ");
            var hash = BCrypt.Net.BCrypt.HashPassword("Password123!");

            db.Users.AddRange(
                new User { Email = "admin@rmis.local", FullName = "ผู้ดูแลระบบ", Role = UserRole.Admin, PasswordHash = hash, DepartmentId = itDept.Id },
                new User { Email = "approver@rmis.local", FullName = "หัวหน้าฝ่ายปฏิบัติการ", Role = UserRole.Approver, PasswordHash = hash, DepartmentId = opsDept.Id },
                new User { Email = "staff@rmis.local", FullName = "เจ้าหน้าที่ปฏิบัติการ", Role = UserRole.Staff, PasswordHash = hash, DepartmentId = opsDept.Id });
            await db.SaveChangesAsync();
        }
    }
}
