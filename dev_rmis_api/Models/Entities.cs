using System.ComponentModel.DataAnnotations;

namespace DevRmisApi.Models;

public class Department
{
    public int Id { get; set; }
    [MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    public ICollection<User> Users { get; set; } = new List<User>();
    public ICollection<Risk> Risks { get; set; } = new List<Risk>();
}

public class RiskCategory
{
    public int Id { get; set; }
    [MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    public ICollection<Risk> Risks { get; set; } = new List<Risk>();
}

public class User
{
    public int Id { get; set; }
    [MaxLength(256)]
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    [MaxLength(200)]
    public string FullName { get; set; } = string.Empty;
    public UserRole Role { get; set; } = UserRole.Staff;
    public int? DepartmentId { get; set; }
    public Department? Department { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class Risk
{
    public int Id { get; set; }
    [MaxLength(300)]
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? Cause { get; set; }
    public string? ImpactDescription { get; set; }

    public int CategoryId { get; set; }
    public RiskCategory? Category { get; set; }

    public int DepartmentId { get; set; }
    public Department? Department { get; set; }

    public int CreatedById { get; set; }
    public User? CreatedBy { get; set; }

    // Assessment: 1..5 each; Score = Likelihood * Impact
    public int Likelihood { get; set; }
    public int Impact { get; set; }
    public int Score { get; set; }
    public RiskLevel Level { get; set; } = RiskLevel.None;

    public RiskStatus Status { get; set; } = RiskStatus.Draft;
    public string? RejectReason { get; set; }

    public int? ApprovedById { get; set; }
    public User? ApprovedBy { get; set; }
    public DateTime? ApprovedAt { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
