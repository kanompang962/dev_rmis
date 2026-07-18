import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div class="w-full max-w-sm bg-white rounded-xl shadow-md p-8">
        <div class="text-center mb-6">
          <h1 class="text-2xl font-bold text-slate-800">RMIS</h1>
          <p class="text-sm text-slate-500">ระบบบริหารความเสี่ยงองค์กร</p>
        </div>

        <form (ngSubmit)="submit()">
          <label class="block text-sm font-medium text-slate-600 mb-1">อีเมล</label>
          <input name="email" [(ngModel)]="email" type="email" required autocomplete="username"
            class="w-full mb-4 px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />

          <label class="block text-sm font-medium text-slate-600 mb-1">รหัสผ่าน</label>
          <input name="password" [(ngModel)]="password" type="password" required autocomplete="current-password"
            class="w-full mb-4 px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />

          @if (error()) {
            <p class="text-sm text-red-600 mb-3">{{ error() }}</p>
          }

          <button type="submit" [disabled]="loading()"
            class="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium py-2 rounded-lg transition">
            {{ loading() ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ' }}
          </button>
        </form>

        <div class="mt-6 text-xs text-slate-400 border-t pt-3">
          <p class="font-medium mb-1">บัญชีทดสอบ (dev):</p>
          <p>admin@rmis.local / approver@rmis.local / staff@rmis.local</p>
          <p>รหัสผ่าน: Password123!</p>
        </div>
      </div>
    </div>
  `
})
export class Login {
  private auth = inject(AuthService);
  private router = inject(Router);

  email = 'staff@rmis.local';
  password = 'Password123!';
  loading = signal(false);
  error = signal('');

  submit() {
    this.error.set('');
    this.loading.set(true);
    this.auth.login(this.email, this.password).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (err) => {
        this.error.set(err?.error?.detail ?? 'เข้าสู่ระบบไม่สำเร็จ');
        this.loading.set(false);
      }
    });
  }
}
