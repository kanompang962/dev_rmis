namespace DevRmisApi.Models;

// ---- Auth ----
public record LoginRequest(string Email, string Password);
public record LoginResponse(string Token, UserDto User);
public record UserDto(int Id, string Email, string FullName, UserRole Role, int? DepartmentId, string? DepartmentName, bool IsActive);

// ---- Admin: users ----
public record CreateUserRequest(string Email, string Password, string FullName, UserRole Role, int? DepartmentId);
public record UpdateUserRequest(string FullName, UserRole Role, int? DepartmentId, bool IsActive);

// ---- Master data ----
public record NameRequest(string Name);
public record NamedDto(int Id, string Name);

// ---- Risks ----
public record RiskUpsertRequest(
    string Title,
    string? Description,
    string? Cause,
    string? ImpactDescription,
    int CategoryId,
    int DepartmentId,
    int Likelihood,
    int Impact);

public record RejectRequest(string Reason);

public record RiskDto(
    int Id,
    string Title,
    string? Description,
    string? Cause,
    string? ImpactDescription,
    int CategoryId,
    string? CategoryName,
    int DepartmentId,
    string? DepartmentName,
    int CreatedById,
    string? CreatedByName,
    int Likelihood,
    int Impact,
    int Score,
    RiskLevel Level,
    RiskStatus Status,
    string? RejectReason,
    string? ApprovedByName,
    DateTime? ApprovedAt,
    DateTime CreatedAt,
    DateTime UpdatedAt);

// ---- Dashboard ----
public record MatrixCell(int Likelihood, int Impact, int Count);
public record CountItem(string Key, int Count);
public record DashboardSummary(
    int Total,
    IEnumerable<CountItem> ByStatus,
    IEnumerable<CountItem> ByLevel,
    IEnumerable<CountItem> ByCategory,
    IEnumerable<MatrixCell> Matrix);
