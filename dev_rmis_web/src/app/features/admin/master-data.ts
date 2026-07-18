import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { Named } from '../../core/models';

@Component({
  selector: 'app-master-data',
  imports: [FormsModule],
  template: `
    <h1 class="text-xl font-bold text-slate-800 mb-4">ข้อมูลตั้งต้น</h1>

    <div class="grid md:grid-cols-2 gap-6">
      <div class="bg-white border border-slate-200 rounded-xl p-5">
        <h2 class="text-sm font-semibold text-slate-700 mb-3">หมวดความเสี่ยง</h2>
        <div class="flex gap-2 mb-3">
          <input [(ngModel)]="newCategory" placeholder="เพิ่มหมวดใหม่" class="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          <button (click)="addCategory()" class="bg-blue-600 hover:bg-blue-700 text-white text-sm px-3 py-2 rounded-lg">เพิ่ม</button>
        </div>
        <ul class="divide-y divide-slate-100">
          @for (c of categories(); track c.id) {
            <li class="flex items-center justify-between py-2 text-sm">
              <span class="text-slate-700">{{ c.name }}</span>
              <button (click)="removeCategory(c)" class="text-red-500 hover:underline text-xs">ลบ</button>
            </li>
          }
        </ul>
      </div>

      <div class="bg-white border border-slate-200 rounded-xl p-5">
        <h2 class="text-sm font-semibold text-slate-700 mb-3">หน่วยงาน</h2>
        <div class="flex gap-2 mb-3">
          <input [(ngModel)]="newDepartment" placeholder="เพิ่มหน่วยงานใหม่" class="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          <button (click)="addDepartment()" class="bg-blue-600 hover:bg-blue-700 text-white text-sm px-3 py-2 rounded-lg">เพิ่ม</button>
        </div>
        <ul class="divide-y divide-slate-100">
          @for (d of departments(); track d.id) {
            <li class="flex items-center justify-between py-2 text-sm">
              <span class="text-slate-700">{{ d.name }}</span>
              <button (click)="removeDepartment(d)" class="text-red-500 hover:underline text-xs">ลบ</button>
            </li>
          }
        </ul>
      </div>
    </div>

    @if (error()) { <p class="text-sm text-red-600 mt-3">{{ error() }}</p> }
  `
})
export class MasterData {
  private api = inject(ApiService);

  categories = signal<Named[]>([]);
  departments = signal<Named[]>([]);
  newCategory = '';
  newDepartment = '';
  error = signal('');

  constructor() { this.load(); }

  load() {
    this.api.categories().subscribe(c => this.categories.set(c));
    this.api.departments().subscribe(d => this.departments.set(d));
  }

  addCategory() {
    if (!this.newCategory.trim()) return;
    this.api.createCategory(this.newCategory.trim()).subscribe({
      next: () => { this.newCategory = ''; this.load(); },
      error: (e) => this.error.set(e?.error?.detail ?? 'เพิ่มไม่สำเร็จ')
    });
  }
  removeCategory(c: Named) {
    this.error.set('');
    this.api.deleteCategory(c.id).subscribe({
      next: () => this.load(),
      error: (e) => this.error.set(e?.error?.detail ?? 'ลบไม่สำเร็จ')
    });
  }
  addDepartment() {
    if (!this.newDepartment.trim()) return;
    this.api.createDepartment(this.newDepartment.trim()).subscribe({
      next: () => { this.newDepartment = ''; this.load(); },
      error: (e) => this.error.set(e?.error?.detail ?? 'เพิ่มไม่สำเร็จ')
    });
  }
  removeDepartment(d: Named) {
    this.error.set('');
    this.api.deleteDepartment(d.id).subscribe({
      next: () => this.load(),
      error: (e) => this.error.set(e?.error?.detail ?? 'ลบไม่สำเร็จ')
    });
  }
}
