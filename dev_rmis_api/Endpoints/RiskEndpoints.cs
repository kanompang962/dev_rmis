using DevRmisApi.Auth;
using DevRmisApi.Data;
using DevRmisApi.Models;
using Microsoft.EntityFrameworkCore;

namespace DevRmisApi.Endpoints;

public static class RiskEndpoints
{
    public static void MapRiskEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/v1/risks").RequireAuthorization();

        // List with optional filters. Staff see only their own; Approver/Admin see all.
        group.MapGet("/", async (
            RmisDbContext db,
            System.Security.Claims.ClaimsPrincipal principal,
            RiskStatus? status, int? categoryId, int? departmentId) =>
        {
            var q = db.Risks
                .Include(r => r.Category).Include(r => r.Department)
                .Include(r => r.CreatedBy).Include(r => r.ApprovedBy)
                .AsQueryable();

            if (principal.GetRole() == UserRole.Staff)
                q = q.Where(r => r.CreatedById == principal.GetUserId());

            if (status is { } s) q = q.Where(r => r.Status == s);
            if (categoryId is { } c) q = q.Where(r => r.CategoryId == c);
            if (departmentId is { } d) q = q.Where(r => r.DepartmentId == d);

            var items = await q.OrderByDescending(r => r.UpdatedAt)
                .Select(r => r.ToDto()).ToListAsync();
            return Results.Ok(items);
        });

        group.MapGet("/{id:int}", async (int id, RmisDbContext db, System.Security.Claims.ClaimsPrincipal principal) =>
        {
            var risk = await LoadWithRefs(db).FirstOrDefaultAsync(r => r.Id == id);
            if (risk is null) return Results.NotFound();
            if (principal.GetRole() == UserRole.Staff && risk.CreatedById != principal.GetUserId())
                return Results.Forbid();
            return Results.Ok(risk.ToDto());
        });

        group.MapPost("/", async (RiskUpsertRequest req, RmisDbContext db, System.Security.Claims.ClaimsPrincipal principal) =>
        {
            var error = Validate(req);
            if (error is not null) return error;

            var (score, level) = RiskScoring.Evaluate(req.Likelihood, req.Impact);
            var now = DateTime.UtcNow;
            var risk = new Risk
            {
                Title = req.Title.Trim(),
                Description = req.Description,
                Cause = req.Cause,
                ImpactDescription = req.ImpactDescription,
                CategoryId = req.CategoryId,
                DepartmentId = req.DepartmentId,
                CreatedById = principal.GetUserId(),
                Likelihood = req.Likelihood,
                Impact = req.Impact,
                Score = score,
                Level = level,
                Status = RiskStatus.Draft,
                CreatedAt = now,
                UpdatedAt = now
            };
            db.Risks.Add(risk);
            await db.SaveChangesAsync();

            var created = await LoadWithRefs(db).FirstAsync(r => r.Id == risk.Id);
            return Results.Created($"/api/v1/risks/{risk.Id}", created.ToDto());
        });

        group.MapPut("/{id:int}", async (int id, RiskUpsertRequest req, RmisDbContext db, System.Security.Claims.ClaimsPrincipal principal) =>
        {
            var risk = await db.Risks.FindAsync(id);
            if (risk is null) return Results.NotFound();
            if (risk.CreatedById != principal.GetUserId())
                return Results.Forbid();
            if (risk.Status != RiskStatus.Draft)
                return Results.Problem(statusCode: 409, title: "Not editable",
                    detail: "แก้ไขได้เฉพาะรายการสถานะ Draft เท่านั้น");

            var error = Validate(req);
            if (error is not null) return error;

            var (score, level) = RiskScoring.Evaluate(req.Likelihood, req.Impact);
            risk.Title = req.Title.Trim();
            risk.Description = req.Description;
            risk.Cause = req.Cause;
            risk.ImpactDescription = req.ImpactDescription;
            risk.CategoryId = req.CategoryId;
            risk.DepartmentId = req.DepartmentId;
            risk.Likelihood = req.Likelihood;
            risk.Impact = req.Impact;
            risk.Score = score;
            risk.Level = level;
            risk.UpdatedAt = DateTime.UtcNow;
            await db.SaveChangesAsync();

            var updated = await LoadWithRefs(db).FirstAsync(r => r.Id == id);
            return Results.Ok(updated.ToDto());
        });

        group.MapDelete("/{id:int}", async (int id, RmisDbContext db, System.Security.Claims.ClaimsPrincipal principal) =>
        {
            var risk = await db.Risks.FindAsync(id);
            if (risk is null) return Results.NotFound();
            if (risk.CreatedById != principal.GetUserId())
                return Results.Forbid();
            if (risk.Status != RiskStatus.Draft)
                return Results.Problem(statusCode: 409, title: "Not deletable",
                    detail: "ลบได้เฉพาะรายการสถานะ Draft เท่านั้น");

            db.Risks.Remove(risk);
            await db.SaveChangesAsync();
            return Results.NoContent();
        });

        // Staff submits their draft for approval.
        group.MapPost("/{id:int}/submit", async (int id, RmisDbContext db, System.Security.Claims.ClaimsPrincipal principal) =>
        {
            var risk = await db.Risks.FindAsync(id);
            if (risk is null) return Results.NotFound();
            if (risk.CreatedById != principal.GetUserId())
                return Results.Forbid();
            if (risk.Status is not (RiskStatus.Draft or RiskStatus.Rejected))
                return Results.Problem(statusCode: 409, title: "Invalid transition",
                    detail: "ส่งอนุมัติได้เฉพาะรายการสถานะ Draft หรือ Rejected");

            risk.Status = RiskStatus.Submitted;
            risk.RejectReason = null;
            risk.UpdatedAt = DateTime.UtcNow;
            await db.SaveChangesAsync();
            return Results.Ok((await LoadWithRefs(db).FirstAsync(r => r.Id == id)).ToDto());
        });

        // Approver/Admin approve.
        group.MapPost("/{id:int}/approve", async (int id, RmisDbContext db, System.Security.Claims.ClaimsPrincipal principal) =>
        {
            var risk = await db.Risks.FindAsync(id);
            if (risk is null) return Results.NotFound();
            if (risk.Status != RiskStatus.Submitted)
                return Results.Problem(statusCode: 409, title: "Invalid transition",
                    detail: "อนุมัติได้เฉพาะรายการสถานะ Submitted");

            risk.Status = RiskStatus.Approved;
            risk.ApprovedById = principal.GetUserId();
            risk.ApprovedAt = DateTime.UtcNow;
            risk.RejectReason = null;
            risk.UpdatedAt = DateTime.UtcNow;
            await db.SaveChangesAsync();
            return Results.Ok((await LoadWithRefs(db).FirstAsync(r => r.Id == id)).ToDto());
        }).RequireAuthorization("ApproverOrAdmin");

        // Approver/Admin reject with a reason -> back to Draft.
        group.MapPost("/{id:int}/reject", async (int id, RejectRequest req, RmisDbContext db, System.Security.Claims.ClaimsPrincipal principal) =>
        {
            if (string.IsNullOrWhiteSpace(req.Reason))
                return Results.Problem(statusCode: 400, title: "Reason required",
                    detail: "ต้องระบุเหตุผลในการตีกลับ");

            var risk = await db.Risks.FindAsync(id);
            if (risk is null) return Results.NotFound();
            if (risk.Status != RiskStatus.Submitted)
                return Results.Problem(statusCode: 409, title: "Invalid transition",
                    detail: "ตีกลับได้เฉพาะรายการสถานะ Submitted");

            risk.Status = RiskStatus.Rejected;
            risk.RejectReason = req.Reason.Trim();
            risk.ApprovedById = null;
            risk.ApprovedAt = null;
            risk.UpdatedAt = DateTime.UtcNow;
            await db.SaveChangesAsync();
            return Results.Ok((await LoadWithRefs(db).FirstAsync(r => r.Id == id)).ToDto());
        }).RequireAuthorization("ApproverOrAdmin");
    }

    private static IQueryable<Risk> LoadWithRefs(RmisDbContext db) =>
        db.Risks
            .Include(r => r.Category).Include(r => r.Department)
            .Include(r => r.CreatedBy).Include(r => r.ApprovedBy);

    private static IResult? Validate(RiskUpsertRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.Title))
            return Results.Problem(statusCode: 400, title: "Validation", detail: "ต้องระบุชื่อความเสี่ยง (Title)");
        if (!RiskScoring.IsValidScale(req.Likelihood) || !RiskScoring.IsValidScale(req.Impact))
            return Results.Problem(statusCode: 400, title: "Validation", detail: "Likelihood และ Impact ต้องอยู่ระหว่าง 1–5");
        return null;
    }
}
