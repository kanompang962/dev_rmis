# RMIS — Risk Management Information System

เอกสารวางแผนโปรเจกต์ตามแนวทาง SDLC (ปรับปรุงล่าสุด: 2026-07-18)

---

## 1. Planning — วางแผน

### ปัญหาที่แก้
องค์กรยังบริหารความเสี่ยงด้วยไฟล์ Excel / เอกสารกระดาษ ทำให้
- ไม่เห็นภาพรวมความเสี่ยงทั้งองค์กร
- การประเมินและอนุมัติล่าช้า ตามสถานะไม่ได้
- ไม่มีประวัติย้อนหลังว่าความเสี่ยงแต่ละรายการถูกจัดการอย่างไร

### ผู้ใช้งานและบทบาท
| Role | สิทธิ์หลัก |
|---|---|
| **Staff** (เจ้าหน้าที่/พนักงานทั่วไป) | บันทึกความเสี่ยง, ประเมินความเสี่ยงของหน่วยงานตัวเอง, ดูรายการของตัวเอง |
| **Approver** (หัวหน้างาน/ผู้อนุมัติ) | ทุกอย่างของ Staff + ตรวจสอบ/อนุมัติ/ตีกลับรายการในหน่วยงาน |
| **Admin** | จัดการผู้ใช้และสิทธิ์, จัดการ Master data (หมวดความเสี่ยง, หน่วยงาน, เกณฑ์ประเมิน) |

### ขอบเขต Phase 1 (MVP)
ทำให้ **flow หลักครบ 1 รอบ**: บันทึกความเสี่ยง → ประเมิน → ส่งอนุมัติ → อนุมัติ/ตีกลับ → ดูสรุปเป็น Risk Matrix

**อยู่ใน MVP**
1. Login + Role-based access (3 บทบาท)
2. Risk Register — CRUD รายการความเสี่ยง
3. Risk Assessment — ประเมินโอกาส (Likelihood 1–5) × ผลกระทบ (Impact 1–5)
4. Approval workflow — Draft → Submitted → Approved / Rejected
5. Dashboard อย่างง่าย — Risk Matrix 5×5 + นับจำนวนตามสถานะ
6. Master data ขั้นต่ำ — หมวดความเสี่ยง, หน่วยงาน

**ยังไม่ทำใน MVP (Phase ถัดไป)**
- แผนจัดการความเสี่ยง (Mitigation plan) และการติดตามผล
- แจ้งเตือนอีเมล / รายงาน Export PDF-Excel
- KRI (Key Risk Indicator), การประเมินรอบปี, Audit log แบบละเอียด

### ความเสี่ยงของโปรเจกต์ (Project risks)
| ความเสี่ยง | แนวทางป้องกัน |
|---|---|
| Database อาจเปลี่ยนจาก Supabase ในอนาคต | ใช้ EF Core + Npgsql ต่อ Supabase แบบ **Postgres ธรรมดา** ไม่ผูกกับ Supabase SDK/Auth → ย้ายไป Postgres/SQL Server อื่นได้โดยแก้แค่ connection string + provider |
| เกณฑ์การประเมินความเสี่ยงแต่ละองค์กรไม่เหมือนกัน | เก็บเกณฑ์เป็น Master data ไม่ hardcode |
| Scope บานปลาย | ยึด MVP ข้างบน ของใหม่เข้า backlog ก่อนเสมอ |

---

## 2. Requirements — ความต้องการ (MVP User Stories)

**Auth**
- ผู้ใช้ login ด้วย email/password ได้รับ JWT; ระบบซ่อนเมนูตาม role และ API ตรวจ role ทุก endpoint

**Risk Register**
- Staff สร้างรายการความเสี่ยง: ชื่อ, รายละเอียด, หมวด, หน่วยงาน, สาเหตุ, ผลกระทบที่คาดว่าจะเกิด
- Staff แก้ไข/ลบได้เฉพาะรายการสถานะ Draft ของตัวเอง

**Assessment**
- Staff เลือก Likelihood (1–5) และ Impact (1–5) → ระบบคำนวณ Risk Score = L × I และระดับ (Low 1–4, Medium 5–9, High 10–14, Extreme 15–25)

**Approval**
- Staff กด Submit → สถานะเป็น Submitted แก้ไขไม่ได้
- Approver เห็นรายการ Submitted ของหน่วยงานตน กด Approve หรือ Reject พร้อมเหตุผล
- Rejected กลับไปเป็น Draft ให้ Staff แก้แล้วส่งใหม่

**Dashboard**
- แสดง Risk Matrix 5×5 (จำนวนรายการ Approved ในแต่ละช่อง) และสรุปจำนวนตามสถานะ/หมวด

**Admin**
- จัดการผู้ใช้ (สร้าง, กำหนด role และหน่วยงาน, ปิดใช้งาน)
- จัดการหมวดความเสี่ยงและหน่วยงาน

---

## 3. Design — ออกแบบ

### Architecture
```
Angular 21 (dev_rmis_web) ──HTTP/JSON──► ASP.NET Core 10 Minimal API (dev_rmis_api)
                                              │ EF Core + Npgsql
                                              ▼
                                   Supabase (PostgreSQL) — dev
```
- **Auth**: JWT ออกโดย API เอง (ไม่ใช้ Supabase Auth เพื่อไม่ผูกติด vendor), password hash ด้วย BCrypt/Argon2
- **API style**: REST, prefix `/api/v1`, Minimal API แยกไฟล์เป็น endpoint groups

### Database (ตารางหลัก)
```
users        (id, email, password_hash, full_name, role, department_id, is_active)
departments  (id, name)
risk_categories (id, name)
risks        (id, title, description, cause, impact_description,
              category_id, department_id, created_by,
              likelihood, impact, score, level,
              status: draft|submitted|approved|rejected,
              reject_reason, approved_by, approved_at,
              created_at, updated_at)
```

### API Endpoints (MVP)
```
POST   /api/v1/auth/login
GET    /api/v1/risks              (filter: status, category, department)
POST   /api/v1/risks
GET    /api/v1/risks/{id}
PUT    /api/v1/risks/{id}         (เฉพาะ draft + เจ้าของ)
DELETE /api/v1/risks/{id}         (เฉพาะ draft + เจ้าของ)
POST   /api/v1/risks/{id}/submit
POST   /api/v1/risks/{id}/approve   (Approver)
POST   /api/v1/risks/{id}/reject    (Approver, ต้องมีเหตุผล)
GET    /api/v1/dashboard/summary
GET    /api/v1/categories | departments        (Admin: POST/PUT/DELETE)
GET    /api/v1/users                            (Admin CRUD)
```

### หน้าจอ (Angular)
1. Login
2. Risk list (ตาราง + filter + สถานะเป็น badge สี)
3. Risk form (สร้าง/แก้ไข + เลือก L×I เห็น score ทันที)
4. Approval queue (สำหรับ Approver)
5. Dashboard (Risk Matrix 5×5)
6. Admin: Users / Categories / Departments

---

## 4. Development — แนวทางพัฒนา
- **Git**: init repo เดียวครอบทั้ง `dev_rmis_api` + `dev_rmis_web`, branch `main` + feature branches, commit message แบบ conventional (`feat:`, `fix:`)
- **Backend**: โครงสร้าง `Endpoints/`, `Models/`, `Data/` (DbContext), `Services/`; validation ทุก input; error response เป็น ProblemDetails
- **Frontend**: standalone components, service ต่อ API แยกจาก component, ใช้ Tailwind ที่ตั้งไว้แล้ว
- **Secrets**: connection string / JWT secret เก็บใน user-secrets หรือ `.env` — **ห้าม commit**

## 5. Testing
- Unit test: logic คำนวณ score/level และ state transition (draft→submitted→approved/rejected)
- Integration test: endpoint หลักกับ DB จริง (Testcontainers หรือ Supabase dev)
- Frontend: Vitest (ติดตั้งแล้ว) สำหรับ service + component สำคัญ
- Manual UAT: ไล่ flow ครบ 1 รอบทั้ง 3 role ก่อนถือว่า MVP เสร็จ

## 6. Deployment (แนวทาง)
- Dev: `dotnet run` + `ng serve` (proxy ไป API)
- ต่อไป: Dockerfile ทั้งสองฝั่ง + CI (build + test) ค่อยเพิ่มเมื่อ MVP นิ่ง
- Migration ด้วย EF Core migrations — ทุกการแก้ schema ต้องผ่าน migration เท่านั้น

## 7. Maintenance
- เก็บ backlog ของฟีเจอร์ Phase 2 ไว้ท้ายเอกสารนี้หรือใน issue tracker
- Log ฝั่ง API ด้วย built-in logging ก่อน เพียงพอสำหรับ MVP

---

## ลำดับงานที่แนะนำ (Roadmap MVP)
1. `git init` + เอกสารนี้เข้า repo
2. Backend: ต่อ Supabase ด้วย EF Core + migration ตารางแรก
3. Auth (login + JWT + role middleware) และ seed ผู้ใช้ 3 role
4. Risk CRUD + state transition + ทดสอบ
5. Frontend: Login → Risk list → Risk form
6. Approval queue + Dashboard
7. Admin pages + UAT ครบ 3 role
