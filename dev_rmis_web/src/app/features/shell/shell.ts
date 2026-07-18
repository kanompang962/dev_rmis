import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="min-h-screen flex flex-col bg-slate-50">
      <header class="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div class="max-w-6xl mx-auto px-4 flex items-center justify-between h-14">
          <div class="flex items-center gap-6">
            <span class="font-bold text-slate-800">RMIS</span>
            <nav class="flex items-center gap-1 text-sm">
              <a routerLink="/dashboard" routerLinkActive="bg-blue-50 text-blue-700"
                class="px-3 py-1.5 rounded-lg text-slate-600 hover:bg-slate-100">แดชบอร์ด</a>
              <a routerLink="/risks" routerLinkActive="bg-blue-50 text-blue-700"
                class="px-3 py-1.5 rounded-lg text-slate-600 hover:bg-slate-100">ความเสี่ยง</a>
              @if (auth.canApprove()) {
                <a routerLink="/approvals" routerLinkActive="bg-blue-50 text-blue-700"
                  class="px-3 py-1.5 rounded-lg text-slate-600 hover:bg-slate-100">รออนุมัติ</a>
              }
              @if (auth.isAdmin()) {
                <a routerLink="/admin/users" routerLinkActive="bg-blue-50 text-blue-700"
                  class="px-3 py-1.5 rounded-lg text-slate-600 hover:bg-slate-100">ผู้ใช้</a>
                <a routerLink="/admin/master" routerLinkActive="bg-blue-50 text-blue-700"
                  class="px-3 py-1.5 rounded-lg text-slate-600 hover:bg-slate-100">ข้อมูลตั้งต้น</a>
              }
            </nav>
          </div>
          <div class="flex items-center gap-3 text-sm">
            <div class="text-right leading-tight">
              <div class="text-slate-700 font-medium">{{ auth.user()?.fullName }}</div>
              <div class="text-xs text-slate-400">{{ auth.user()?.role }}</div>
            </div>
            <button (click)="logout()" class="text-slate-500 hover:text-red-600 px-2 py-1">ออกจากระบบ</button>
          </div>
        </div>
      </header>

      <main class="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
        <router-outlet />
      </main>
    </div>
  `
})
export class Shell {
  auth = inject(AuthService);
  private router = inject(Router);

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
