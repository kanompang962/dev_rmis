import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Named, RiskDto, RiskUpsert, levelColor, statusColor, statusLabel } from '../../core/models';

@Component({
  selector: 'app-risk-form',
  imports: [FormsModule],
  template: `
    <div class="max-w-3xl mx-auto">
      <div class="flex items-center justify-between mb-4">
        <h1 class="text-xl font-bold text-slate-800">{{ isNew() ? 'เพิ่มความเสี่ยง' : 'รายละเอียดความเสี่ยง' }}</h1>
        @if (risk()) {
          <span class="px-2 py-0.5 rounded-full text-xs font-medium" [class]="statusColor(risk()!.status)">{{ statusLabel(risk()!.status) }}</span>
        }
      </div>

      @if (risk()?.status === 'Rejected' && risk()?.rejectReason) {
        <div class="mb-4 bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
          <span class="font-medium">เหตุผลที่ตีกลับ:</span> {{ risk()!.rejectReason }}
        </div>
      }

      <div class="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div>
          <label class="block text-sm font-medium text-slate-600 mb-1">ชื่อความเสี่ยง *</label>
          <input [(ngModel)]="form.title" [disabled]="readonly()" class="w-full px-3 py-2 border border-slate-300 rounded-lg disabled:bg-slate-100" />
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-slate-600 mb-1">หมวด *</label>
            <select [(ngModel)]="form.categoryId" [disabled]="readonly()" class="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white disabled:bg-slate-100">
              @for (c of categories(); track c.id) { <option [value]="c.id">{{ c.name }}</option> }
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-600 mb-1">หน่วยงาน *</label>
            <select [(ngModel)]="form.departmentId" [disabled]="readonly()" class="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white disabled:bg-slate-100">
              @for (d of departments(); track d.id) { <option [value]="d.id">{{ d.name }}</option> }
            </select>
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-600 mb-1">รายละเอียด</label>
          <textarea [(ngModel)]="form.description" [disabled]="readonly()" rows="2" class="w-full px-3 py-2 border border-slate-300 rounded-lg disabled:bg-slate-100"></textarea>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-slate-600 mb-1">สาเหตุ</label>
            <textarea [(ngModel)]="form.cause" [disabled]="readonly()" rows="2" class="w-full px-3 py-2 border border-slate-300 rounded-lg disabled:bg-slate-100"></textarea>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-600 mb-1">ผลกระทบที่คาดว่าจะเกิด</label>
            <textarea [(ngModel)]="form.impactDescription" [disabled]="readonly()" rows="2" class="w-full px-3 py-2 border border-slate-300 rounded-lg disabled:bg-slate-100"></textarea>
          </div>
        </div>

        <div class="border-t border-slate-100 pt-4">
          <h2 class="text-sm font-semibold text-slate-700 mb-3">การประเมินความเสี่ยง</h2>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-slate-600 mb-1">โอกาสเกิด (Likelihood) 1–5</label>
              <select [(ngModel)]="form.likelihood" [disabled]="readonly()" class="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white disabled:bg-slate-100">
                @for (n of scale; track n) { <option [value]="n">{{ n }}</option> }
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-600 mb-1">ผลกระทบ (Impact) 1–5</label>
              <select [(ngModel)]="form.impact" [disabled]="readonly()" class="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white disabled:bg-slate-100">
                @for (n of scale; track n) { <option [value]="n">{{ n }}</option> }
              </select>
            </div>
          </div>
          <div class="mt-3 flex items-center gap-4 text-sm">
            <span class="text-slate-500">คะแนนความเสี่ยง (L×I):</span>
            <span class="text-lg font-bold text-slate-800">{{ previewScore() }}</span>
            <span class="px-2 py-0.5 rounded-full text-xs font-medium" [class]="levelColor(previewLevel())">{{ previewLevel() }}</span>
          </div>
        </div>

        @if (error()) { <p class="text-sm text-red-600">{{ error() }}</p> }

        <div class="flex items-center gap-2 border-t border-slate-100 pt-4">
          @if (!readonly()) {
            <button (click)="save()" [disabled]="saving()" class="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium px-4 py-2 rounded-lg">บันทึก</button>
          }
          @if (canSubmit()) {
            <button (click)="submitForApproval()" class="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium px-4 py-2 rounded-lg">ส่งอนุมัติ</button>
          }
          @if (canDelete()) {
            <button (click)="remove()" class="text-red-600 hover:bg-red-50 text-sm font-medium px-4 py-2 rounded-lg">ลบ</button>
          }
          <button (click)="back()" class="text-slate-500 hover:bg-slate-100 text-sm px-4 py-2 rounded-lg ml-auto">กลับ</button>
        </div>
      </div>
    </div>
  `
})
export class RiskForm {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  auth = inject(AuthService);

  scale = [1, 2, 3, 4, 5];
  categories = signal<Named[]>([]);
  departments = signal<Named[]>([]);
  risk = signal<RiskDto | null>(null);
  saving = signal(false);
  error = signal('');

  form: RiskUpsert = {
    title: '', description: null, cause: null, impactDescription: null,
    categoryId: 0, departmentId: 0, likelihood: 1, impact: 1
  };

  id = signal<number | null>(null);
  isNew = computed(() => this.id() === null);

  // Only the owner can edit, and only while Draft.
  readonly = computed(() => {
    const r = this.risk();
    if (!r) return false;
    return !(r.status === 'Draft' && r.createdById === this.auth.user()?.id);
  });

  canSubmit = computed(() => {
    const r = this.risk();
    return !!r && (r.status === 'Draft' || r.status === 'Rejected') && r.createdById === this.auth.user()?.id;
  });

  canDelete = computed(() => {
    const r = this.risk();
    return !!r && r.status === 'Draft' && r.createdById === this.auth.user()?.id;
  });

  previewScore = computed(() => Number(this.form.likelihood) * Number(this.form.impact));
  previewLevel = computed(() => {
    const s = this.previewScore();
    if (s <= 0) return 'None' as const;
    if (s <= 4) return 'Low' as const;
    if (s <= 9) return 'Medium' as const;
    if (s <= 14) return 'High' as const;
    return 'Extreme' as const;
  });

  levelColor = levelColor;
  statusColor = statusColor;
  statusLabel = statusLabel;

  constructor() {
    this.api.categories().subscribe(c => {
      this.categories.set(c);
      if (this.isNew() && c.length) this.form.categoryId = c[0].id;
    });
    this.api.departments().subscribe(d => {
      this.departments.set(d);
      if (this.isNew() && d.length) this.form.departmentId = d[0].id;
    });

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = Number(idParam);
      this.id.set(id);
      this.api.getRisk(id).subscribe(r => this.applyRisk(r));
    }
  }

  private applyRisk(r: RiskDto) {
    this.risk.set(r);
    this.form = {
      title: r.title, description: r.description, cause: r.cause,
      impactDescription: r.impactDescription, categoryId: r.categoryId,
      departmentId: r.departmentId, likelihood: r.likelihood, impact: r.impact
    };
  }

  save() {
    this.error.set('');
    if (!this.form.title.trim()) { this.error.set('กรุณาระบุชื่อความเสี่ยง'); return; }
    this.saving.set(true);
    const body: RiskUpsert = {
      ...this.form,
      categoryId: Number(this.form.categoryId),
      departmentId: Number(this.form.departmentId),
      likelihood: Number(this.form.likelihood),
      impact: Number(this.form.impact)
    };
    const req = this.isNew() ? this.api.createRisk(body) : this.api.updateRisk(this.id()!, body);
    req.subscribe({
      next: (r) => {
        this.saving.set(false);
        if (this.isNew()) { this.router.navigate(['/risks', r.id]); }
        else { this.applyRisk(r); }
      },
      error: (e) => { this.error.set(e?.error?.detail ?? 'บันทึกไม่สำเร็จ'); this.saving.set(false); }
    });
  }

  submitForApproval() {
    this.api.submitRisk(this.id()!).subscribe({
      next: (r) => this.applyRisk(r),
      error: (e) => this.error.set(e?.error?.detail ?? 'ส่งอนุมัติไม่สำเร็จ')
    });
  }

  remove() {
    if (!confirm('ยืนยันการลบรายการนี้?')) return;
    this.api.deleteRisk(this.id()!).subscribe({ next: () => this.router.navigate(['/risks']) });
  }

  back() { this.router.navigate(['/risks']); }
}
