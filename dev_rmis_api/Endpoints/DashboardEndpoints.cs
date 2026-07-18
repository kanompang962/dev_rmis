using DevRmisApi.Data;
using DevRmisApi.Models;
using Microsoft.EntityFrameworkCore;

namespace DevRmisApi.Endpoints;

public static class DashboardEndpoints
{
    public static void MapDashboardEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/v1/dashboard/summary", async (RmisDbContext db) =>
        {
            var risks = await db.Risks
                .Select(r => new { r.Status, r.Level, r.Likelihood, r.Impact, CategoryName = r.Category!.Name })
                .ToListAsync();

            var byStatus = risks.GroupBy(r => r.Status)
                .Select(g => new CountItem(g.Key.ToString(), g.Count())).ToList();

            var byLevel = risks.GroupBy(r => r.Level)
                .Select(g => new CountItem(g.Key.ToString(), g.Count())).ToList();

            var byCategory = risks.GroupBy(r => r.CategoryName)
                .Select(g => new CountItem(g.Key, g.Count())).ToList();

            // Matrix counts only Approved risks with a valid 1..5 scale.
            var matrix = risks
                .Where(r => r.Status == RiskStatus.Approved
                            && r.Likelihood is >= 1 and <= 5
                            && r.Impact is >= 1 and <= 5)
                .GroupBy(r => new { r.Likelihood, r.Impact })
                .Select(g => new MatrixCell(g.Key.Likelihood, g.Key.Impact, g.Count()))
                .ToList();

            return Results.Ok(new DashboardSummary(risks.Count, byStatus, byLevel, byCategory, matrix));
        }).RequireAuthorization();
    }
}
