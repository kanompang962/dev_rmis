import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { RiskDto, levelColor } from '../../core/models';

@Component({
  selector: 'app-approval-list',
  imports: [FormsModule],
  template: `
    <h1 class="text-xl font-bold text-slate-800 mb-4">รายการรออนุมัติ</h1>

    @if (loading()) {
      <p class="text-slate-500">กำลังโหลด...</p>
    } @else if (risks().length === 0) {
      <div class="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-400">ไม่มีรายการรออนุมัติ</div>
    } @else {
      <div class="space-y-3">
        @for (r of risks(); track r.id) {
          <div class="bg-white border border-slate-200 rounded-xl p-4">
            <div class="flex items-start justify-between gap-4">
              <div>
                <div class="font-medium text-slate-800">{{ r.title }}</div>
                <div class="text-xs text-slate-400 mb-2">{{ r.categoryName }} · {{ r.departmentName }} · โดย {{ r.createdByName }}</div>
                @if (r.description) { <p class="text-sm text-slate-600">{{ r.description }}</p> }
                <div class="mt-2 flex items-center gap-3 text-sm">
                  <span class="text-slate-500">L×I = {{ r.likelihood }}×{{ r.impact }} = <b>{{ r.score }}</b></span>
                  <span class="px-2 py-0.5 rounded-full text-xs font-medium" [class]="levelColor(r.level)">{{ r.level }}</span>
                </div>
              </div>
              <div class="flex flex-col gap-2 shrink-0 w-40">
                <button (click)="approve(r)" class="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium px-3 py-1.5 rounded-lg">อนุมัติ</button>
                @if (rejecting() === r.id) {
                  <input [(ngModel)]="reason" placeholder="เหตุผล" class="px-2 py-1 border border-slate-300 rounded-lg text-sm" />
                  <button (click)="confirmReject(r)" class="bg-red-600 hover:bg-red-700 text-white text-sm px-3 py-1.5 rounded-lg">ยืนยันตีกลับ</button>
                } @else {
                  <button (click)="startReject(r)" class="border border-red-300 text-red-600 hover:bg-red-50 text-sm px-3 py-1.5 rounded-lg">ตีกลับ</button>
                }
              </div>
            </div>
          </div>
        }
      </div>
    }
  `
})
export class ApprovalList {
  private api = inject(ApiService);

  risks = signal<RiskDto[]>([]);
  loading = signal(true);
  rejecting = signal<number | null>(null);
  reason = '';

  levelColor = levelColor;

  constructor() { this.load(); }

  load() {
    this.loading.set(true);
    this.api.listRisks({ status: 'Submitted' }).subscribe({
      next: (d) => { this.risks.set(d); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  approve(r: RiskDto) {
    this.api.approveRisk(r.id).subscribe({ next: () => this.load() });
  }

  startReject(r: RiskDto) { this.rejecting.set(r.id); this.reason = ''; }

  confirmReject(r: RiskDto) {
    if (!this.reason.trim()) return;
    this.api.rejectRisk(r.id, this.reason.trim()).subscribe({
      next: () => { this.rejecting.set(null); this.load(); }
    });
  }
}
