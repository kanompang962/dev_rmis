# RMIS — Risk Management Information System

ระบบบริหารความเสี่ยงองค์กร (MVP) — ดูแผนงานฉบับเต็มตาม SDLC ที่ [docs/PROJECT-PLAN.md](docs/PROJECT-PLAN.md)

## โครงสร้าง
- `dev_rmis_api/` — ASP.NET Core 10 Minimal API + EF Core (Npgsql/Postgres), JWT auth
- `dev_rmis_web/` — Angular 21 + Tailwind 4

## ฟีเจอร์ (MVP)
- Login + สิทธิ์ตามบทบาท: **Staff / Approver / Admin**
- ทะเบียนความเสี่ยง (CRUD) + ประเมิน Likelihood × Impact (1–5) → Score & ระดับ (Low/Medium/High/Extreme)
- Workflow: **Draft → Submitted → Approved / Rejected** (ตีกลับต้องระบุเหตุผล)
- Dashboard: สรุปตามสถานะ + Risk Matrix 5×5 + จำแนกตามหมวด
- Admin: จัดการผู้ใช้ + ข้อมูลตั้งต้น (หมวดความเสี่ยง, หน่วยงาน)

## การตั้งค่าและรัน (dev)

### 1. Backend
ตั้งค่า connection string ของ Supabase (Postgres) และ JWT secret ผ่าน **user-secrets** (แนะนำ ไม่ commit):

```bash
cd dev_rmis_api
dotnet user-secrets init
dotnet user-secrets set "ConnectionStrings:Default" "Host=aws-0-REGION.pooler.supabase.com;Port=5432;Database=postgres;Username=postgres.PROJECT_REF;Password=YOUR_PASSWORD;SSL Mode=Require;Trust Server Certificate=true"
dotnet user-secrets set "Jwt:Secret" "ใส่ค่า secret ยาว >= 32 ตัวอักษร"
dotnet run
```
> เริ่มต้นครั้งแรกจะรัน EF migrations และ seed ข้อมูลตัวอย่างอัตโนมัติ (โหมด Development)
> API: http://localhost:5119

**บัญชีทดสอบ (seed):** `admin@rmis.local`, `approver@rmis.local`, `staff@rmis.local` — รหัสผ่าน `Password123!`

### 2. Frontend
```bash
cd dev_rmis_web
npm install
npm start        # http://localhost:4200 (proxy /api -> :5119)
```

### เปลี่ยน Database ในอนาคต
โค้ดใช้ EF Core + Npgsql แบบ Postgres มาตรฐาน ไม่ผูกกับ Supabase SDK/Auth
การย้ายไป Postgres/SQL Server อื่นทำได้โดยแก้ connection string (และ provider หากเปลี่ยนชนิด DB)

## Test
- Backend: logic การให้คะแนนอยู่ใน `Models/RiskScoring.cs`
- Frontend: `cd dev_rmis_web && npm test` (Vitest — ทดสอบเกณฑ์ระดับความเสี่ยง)

## EF migrations
```bash
cd dev_rmis_api
dotnet ef migrations add <Name> --output-dir Data/Migrations
dotnet ef database update
```
