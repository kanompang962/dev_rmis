using DevRmisApi.Models;
using Microsoft.EntityFrameworkCore;

namespace DevRmisApi.Data;

public class RmisDbContext(DbContextOptions<RmisDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<Department> Departments => Set<Department>();
    public DbSet<RiskCategory> RiskCategories => Set<RiskCategory>();
    public DbSet<Risk> Risks => Set<Risk>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<User>().HasIndex(u => u.Email).IsUnique();

        b.Entity<Department>().HasIndex(d => d.Name).IsUnique();
        b.Entity<RiskCategory>().HasIndex(c => c.Name).IsUnique();

        b.Entity<Risk>()
            .HasOne(r => r.CreatedBy)
            .WithMany()
            .HasForeignKey(r => r.CreatedById)
            .OnDelete(DeleteBehavior.Restrict);

        b.Entity<Risk>()
            .HasOne(r => r.ApprovedBy)
            .WithMany()
            .HasForeignKey(r => r.ApprovedById)
            .OnDelete(DeleteBehavior.Restrict);

        b.Entity<Risk>()
            .HasOne(r => r.Category)
            .WithMany(c => c.Risks)
            .HasForeignKey(r => r.CategoryId)
            .OnDelete(DeleteBehavior.Restrict);

        b.Entity<Risk>()
            .HasOne(r => r.Department)
            .WithMany(d => d.Risks)
            .HasForeignKey(r => r.DepartmentId)
            .OnDelete(DeleteBehavior.Restrict);

        // Store enums as text for readability in the DB
        b.Entity<User>().Property(u => u.Role).HasConversion<string>().HasMaxLength(20);
        b.Entity<Risk>().Property(r => r.Status).HasConversion<string>().HasMaxLength(20);
        b.Entity<Risk>().Property(r => r.Level).HasConversion<string>().HasMaxLength(20);
    }
}
