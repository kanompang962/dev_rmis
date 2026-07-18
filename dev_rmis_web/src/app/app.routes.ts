import { Routes } from '@angular/router';
import { adminGuard, approverGuard, authGuard } from './core/guards';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./features/login/login').then(m => m.Login) },
  {
    path: '',
    loadComponent: () => import('./features/shell/shell').then(m => m.Shell),
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', loadComponent: () => import('./features/dashboard/dashboard').then(m => m.Dashboard) },
      { path: 'risks', loadComponent: () => import('./features/risks/risk-list').then(m => m.RiskList) },
      { path: 'risks/new', loadComponent: () => import('./features/risks/risk-form').then(m => m.RiskForm) },
      { path: 'risks/:id', loadComponent: () => import('./features/risks/risk-form').then(m => m.RiskForm) },
      { path: 'approvals', canActivate: [approverGuard], loadComponent: () => import('./features/approvals/approval-list').then(m => m.ApprovalList) },
      { path: 'admin/users', canActivate: [adminGuard], loadComponent: () => import('./features/admin/users').then(m => m.Users) },
      { path: 'admin/master', canActivate: [adminGuard], loadComponent: () => import('./features/admin/master-data').then(m => m.MasterData) },
    ]
  },
  { path: '**', redirectTo: '' }
];
