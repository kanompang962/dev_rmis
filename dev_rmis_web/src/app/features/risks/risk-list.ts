import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { RiskDto, RiskStatus, levelColor, statusColor, statusLabel } from '../../core/models';

@Component({
  selector: 'app-risk-list',
  imports: [FormsModule, RouterLink],
  template: `
    <div class="flex items-center justify-between mb-4">
      <h1 class="text-xl font-bold text-slate-800">ทะเบียนความเสี่ยง</h1>
      <a routerLink="/risks/new" class="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg">+ เพิ่มความเสี่ยง</a>
    </div>

    <div class="mb-4 flex gap-2 text-sm">
      <select [(ngModel)]="statusFilter" (ngModelChange)="load()"
        class="border border-slate-300 rounded-lg px-3 py-1.5 bg-white">
        <option value="">ทุกสถานะ</option>
        <option value="Draft">ร่าง</option>
        <option value="Submitted">รออนุมัติ</option>
        <option value="Approved">อนุมัติแล้ว</option>
        <option value="Rejected">ตีกลับ</option>
      </select>
    </div>

    @if (loading()) {
      <p class="text-slate-500">กำลังโหลด...</p>
    } @else if (risks().length === 0) {
      <div class="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-400">
        ยังไม่มีรายการความเสี่ยง
      </div>
    } @else {
      <div class="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <table class="w-full text-sm">
          <thead class="bg-slate-50 text-slate-500 text-left">
            <tr>
              <th class="px-4 py-2 font-medium">ความเสี่ยง</th>
              <th class="px-4 py-2 font-medium">หมวด</th>
              <th class="px-4 py-2 font-medium text-center">L×I</th>
              <th class="px-4 py-2 font-medium text-center">Score</th>
              <th class="px-4 py-2 font-medium text-center">ระดับ</th>
              <th class="px-4 py-2 font-medium text-center">สถานะ</th>
              <th class="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody>
            @for (r of risks(); track r.id) {
              <tr class="border-t border-slate-100 hover:bg-slate-50">
                <td class="px-4 py-2">
                  <div class="font-medium text-slate-800">{{ r.title }}</div>
                  <div class="text-xs text-slate-400">{{ r.departmentName }} · โดย {{ r.createdByName }}</div>
                </td>
                <td class="px-4 py-2 text-slate-600">{{ r.categoryName }}</td>
                <td class="px-4 py-2 text-center text-slate-600">{{ r.likelihood }}×{{ r.impact }}</td>
                <td class="px-4 py-2 text-center font-semibold text-slate-700">{{ r.score }}</td>
                <td class="px-4 py-2 text-center">
                  <span class="px-2 py-0.5 rounded-full text-xs font-medium" [class]="levelColor(r.level)">{{ r.level }}</span>
                </td>
                <td class="px-4 py-2 text-center">
                  <span class="px-2 py-0.5 rounded-full text-xs font-medium" [class]="statusColor(r.status)">{{ statusLabel(r.status) }}</span>
                </td>
                <td class="px-4 py-2 text-right">
                  <a [routerLink]="['/risks', r.id]" class="text-blue-600 hover:underline text-sm">เปิด</a>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  `
})
export class RiskList {
  private api = inject(ApiService);
  auth = inject(AuthService);

  risks = signal<RiskDto[]>([]);
  loading = signal(true);
  statusFilter: RiskStatus | '' = '';

  levelColor = levelColor;
  statusColor = statusColor;
  statusLabel = statusLabel;

  constructor() {
    this.load();
  }

  load() {
    this.loading.set(true);
    this.api.listRisks(this.statusFilter ? { status: this.statusFilter } : undefined).subscribe({
      next: (data) => { this.risks.set(data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }
}
