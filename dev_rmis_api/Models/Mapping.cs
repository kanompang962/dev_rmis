namespace DevRmisApi.Models;

public static class Mapping
{
    public static UserDto ToDto(this User u) =>
        new(u.Id, u.Email, u.FullName, u.Role, u.DepartmentId, u.Department?.Name, u.IsActive);

    public static RiskDto ToDto(this Risk r) =>
        new(
            r.Id, r.Title, r.Description, r.Cause, r.ImpactDescription,
            r.CategoryId, r.Category?.Name,
            r.DepartmentId, r.Department?.Name,
            r.CreatedById, r.CreatedBy?.FullName,
            r.Likelihood, r.Impact, r.Score, r.Level,
            r.Status, r.RejectReason,
            r.ApprovedBy?.FullName, r.ApprovedAt,
            r.CreatedAt, r.UpdatedAt);
}
