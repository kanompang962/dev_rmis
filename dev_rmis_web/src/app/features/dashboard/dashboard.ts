import { Component, computed, inject, signal } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { DashboardSummary, statusColor, statusLabel } from '../../core/models';
import { RiskStatus } from '../../core/models';

@Component({
  selector: 'app-dashboard',
  template: `
    <h1 class="text-xl font-bold text-slate-800 mb-4">แดชบอร์ดความเสี่ยง</h1>

    @if (loading()) {
      <p class="text-slate-500">กำลังโหลด...</p>
    } @else if (data(); as d) {
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <div class="bg-white border border-slate-200 rounded-xl p-4">
          <div class="text-xs text-slate-400">ความเสี่ยงทั้งหมด</div>
          <div class="text-2xl font-bold text-slate-800">{{ d.total }}</div>
        </div>
        @for (s of d.byStatus; track s.key) {
          <div class="bg-white border border-slate-200 rounded-xl p-4">
            <div class="text-xs">
              <span class="px-2 py-0.5 rounded-full font-medium" [class]="statusColor(s.key)">{{ statusLabel(s.key) }}</span>
            </div>
            <div class="text-2xl font-bold text-slate-800 mt-1">{{ s.count }}</div>
          </div>
        }
      </div>

      <div class="grid md:grid-cols-2 gap-6">
        <div class="bg-white border border-slate-200 rounded-xl p-5">
          <h2 class="text-sm font-semibold text-slate-700 mb-1">Risk Matrix 5×5</h2>
          <p class="text-xs text-slate-400 mb-3">นับเฉพาะความเสี่ยงที่อนุมัติแล้ว</p>
          <div class="flex">
            <div class="flex items-center">
              <span class="text-xs text-slate-500 -rotate-90 whitespace-nowrap">ผลกระทบ (Impact) →</span>
            </div>
            <div class="flex-1">
              <table class="w-full border-collapse">
                <tbody>
                  @for (imp of impactRows; track imp) {
                    <tr>
                      <td class="text-xs text-slate-400 pr-1 text-right w-5">{{ imp }}</td>
                      @for (lik of likCols; track lik) {
                        <td class="p-0.5">
                          <div class="aspect-square flex items-center justify-center rounded text-sm font-semibold text-white"
                            [style.background-color]="cellColor(lik, imp)">
                            {{ count(lik, imp) || '' }}
                          </div>
                        </td>
                      }
                    </tr>
                  }
                  <tr>
                    <td></td>
                    @for (lik of likCols; track lik) {
                      <td class="text-xs text-slate-400 text-center pt-1">{{ lik }}</td>
                    }
                  </tr>
                </tbody>
              </table>
              <div class="text-xs text-slate-500 text-center mt-1">โอกาสเกิด (Likelihood) →</div>
            </div>
          </div>
        </div>

        <div class="bg-white border border-slate-200 rounded-xl p-5">
          <h2 class="text-sm font-semibold text-slate-700 mb-3">จำแนกตามหมวด</h2>
          @if (d.byCategory.length === 0) {
            <p class="text-sm text-slate-400">ยังไม่มีข้อมูล</p>
          } @else {
            <div class="space-y-2">
              @for (c of d.byCategory; track c.key) {
                <div>
                  <div class="flex justify-between text-sm mb-0.5">
                    <span class="text-slate-600">{{ c.key }}</span>
                    <span class="text-slate-500 font-medium">{{ c.count }}</span>
                  </div>
                  <div class="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div class="h-full bg-blue-500 rounded-full" [style.width.%]="pct(c.count)"></div>
                  </div>
                </div>
              }
            </div>
          }
        </div>
      </div>
    }
  `
})
export class Dashboard {
  private api = inject(ApiService);

  data = signal<DashboardSummary | null>(null);
  loading = signal(true);

  impactRows = [5, 4, 3, 2, 1];
  likCols = [1, 2, 3, 4, 5];

  statusColor = (k: string) => statusColor(k as RiskStatus);
  statusLabel = (k: string) => statusLabel(k as RiskStatus);

  maxCategory = computed(() => Math.max(1, ...(this.data()?.byCategory.map(c => c.count) ?? [1])));

  constructor() {
    this.api.dashboard().subscribe({
      next: (d) => { this.data.set(d); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  count(lik: number, imp: number): number {
    return this.data()?.matrix.find(m => m.likelihood === lik && m.impact === imp)?.count ?? 0;
  }

  cellColor(lik: number, imp: number): string {
    const score = lik * imp;
    if (score <= 4) return '#16a34a';   // green
    if (score <= 9) return '#ca8a04';   // yellow
    if (score <= 14) return '#ea580c';  // orange
    return '#dc2626';                    // red
  }

  pct(count: number): number {
    return Math.round((count / this.maxCategory()) * 100);
  }
}
