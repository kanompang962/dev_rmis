import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { CreateUserRequest, Named, UserDto, UserRole } from '../../core/models';

@Component({
  selector: 'app-users',
  imports: [FormsModule],
  template: `
    <div class="flex items-center justify-between mb-4">
      <h1 class="text-xl font-bold text-slate-800">จัดการผู้ใช้</h1>
      <button (click)="showForm.set(!showForm())" class="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg">
        {{ showForm() ? 'ปิด' : '+ เพิ่มผู้ใช้' }}
      </button>
    </div>

    @if (showForm()) {
      <div class="bg-white border border-slate-200 rounded-xl p-4 mb-4 grid grid-cols-2 gap-3">
        <input [(ngModel)]="nu.email" placeholder="อีเมล" class="px-3 py-2 border border-slate-300 rounded-lg" />
        <input [(ngModel)]="nu.password" placeholder="รหัสผ่าน" type="text" class="px-3 py-2 border border-slate-300 rounded-lg" />
        <input [(ngModel)]="nu.fullName" placeholder="ชื่อ-นามสกุล" class="px-3 py-2 border border-slate-300 rounded-lg" />
        <select [(ngModel)]="nu.role" class="px-3 py-2 border border-slate-300 rounded-lg bg-white">
          <option value="Staff">Staff</option>
          <option value="Approver">Approver</option>
          <option value="Admin">Admin</option>
        </select>
        <select [(ngModel)]="nu.departmentId" class="px-3 py-2 border border-slate-300 rounded-lg bg-white">
          <option [ngValue]="null">— ไม่ระบุหน่วยงาน —</option>
          @for (d of departments(); track d.id) { <option [ngValue]="d.id">{{ d.name }}</option> }
        </select>
        <div class="col-span-2 flex items-center gap-2">
          <button (click)="create()" class="bg-emerald-600 hover:bg-emerald-700 text-white text-sm px-4 py-2 rounded-lg">บันทึก</button>
          @if (error()) { <span class="text-sm text-red-600">{{ error() }}</span> }
        </div>
      </div>
    }

    <div class="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <table class="w-full text-sm">
        <thead class="bg-slate-50 text-slate-500 text-left">
          <tr>
            <th class="px-4 py-2 font-medium">ชื่อ</th>
            <th class="px-4 py-2 font-medium">อีเมล</th>
            <th class="px-4 py-2 font-medium">บทบาท</th>
            <th class="px-4 py-2 font-medium">หน่วยงาน</th>
            <th class="px-4 py-2 font-medium text-center">สถานะ</th>
            <th class="px-4 py-2"></th>
          </tr>
        </thead>
        <tbody>
          @for (u of users(); track u.id) {
            <tr class="border-t border-slate-100">
              <td class="px-4 py-2 text-slate-800">{{ u.fullName }}</td>
              <td class="px-4 py-2 text-slate-600">{{ u.email }}</td>
              <td class="px-4 py-2">
                <select [ngModel]="u.role" (ngModelChange)="changeRole(u, $event)" class="border border-slate-200 rounded px-2 py-1 bg-white">
                  <option value="Staff">Staff</option>
                  <option value="Approver">Approver</option>
                  <option value="Admin">Admin</option>
                </select>
              </td>
              <td class="px-4 py-2 text-slate-600">{{ u.departmentName ?? '—' }}</td>
              <td class="px-4 py-2 text-center">
                @if (u.isActive) { <span class="text-green-600 text-xs font-medium">ใช้งาน</span> }
                @else { <span class="text-slate-400 text-xs font-medium">ปิด</span> }
              </td>
              <td class="px-4 py-2 text-right">
                <button (click)="toggleActive(u)" class="text-sm text-blue-600 hover:underline">
                  {{ u.isActive ? 'ปิดใช้งาน' : 'เปิดใช้งาน' }}
                </button>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `
})
export class Users {
  private api = inject(ApiService);

  users = signal<UserDto[]>([]);
  departments = signal<Named[]>([]);
  showForm = signal(false);
  error = signal('');

  nu: CreateUserRequest = { email: '', password: '', fullName: '', role: 'Staff', departmentId: null };

  constructor() {
    this.load();
    this.api.departments().subscribe(d => this.departments.set(d));
  }

  load() { this.api.users().subscribe(u => this.users.set(u)); }

  create() {
    this.error.set('');
    this.api.createUser({ ...this.nu, departmentId: this.nu.departmentId ? Number(this.nu.departmentId) : null }).subscribe({
      next: () => {
        this.nu = { email: '', password: '', fullName: '', role: 'Staff', departmentId: null };
        this.showForm.set(false);
        this.load();
      },
      error: (e) => this.error.set(e?.error?.detail ?? 'บันทึกไม่สำเร็จ')
    });
  }

  changeRole(u: UserDto, role: UserRole) {
    this.api.updateUser(u.id, { fullName: u.fullName, role, departmentId: u.departmentId, isActive: u.isActive })
      .subscribe({ next: () => this.load() });
  }

  toggleActive(u: UserDto) {
    this.api.updateUser(u.id, { fullName: u.fullName, role: u.role, departmentId: u.departmentId, isActive: !u.isActive })
      .subscribe({ next: () => this.load() });
  }
}
