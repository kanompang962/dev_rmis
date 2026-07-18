import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  CreateUserRequest, DashboardSummary, Named, RiskDto, RiskStatus,
  RiskUpsert, UpdateUserRequest, UserDto
} from './models';

const BASE = '/api/v1';

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  // ---- Risks ----
  listRisks(filter?: { status?: RiskStatus; categoryId?: number; departmentId?: number }): Observable<RiskDto[]> {
    let params = new HttpParams();
    if (filter?.status) params = params.set('status', filter.status);
    if (filter?.categoryId) params = params.set('categoryId', filter.categoryId);
    if (filter?.departmentId) params = params.set('departmentId', filter.departmentId);
    return this.http.get<RiskDto[]>(`${BASE}/risks`, { params });
  }
  getRisk(id: number): Observable<RiskDto> {
    return this.http.get<RiskDto>(`${BASE}/risks/${id}`);
  }
  createRisk(body: RiskUpsert): Observable<RiskDto> {
    return this.http.post<RiskDto>(`${BASE}/risks`, body);
  }
  updateRisk(id: number, body: RiskUpsert): Observable<RiskDto> {
    return this.http.put<RiskDto>(`${BASE}/risks/${id}`, body);
  }
  deleteRisk(id: number): Observable<void> {
    return this.http.delete<void>(`${BASE}/risks/${id}`);
  }
  submitRisk(id: number): Observable<RiskDto> {
    return this.http.post<RiskDto>(`${BASE}/risks/${id}/submit`, {});
  }
  approveRisk(id: number): Observable<RiskDto> {
    return this.http.post<RiskDto>(`${BASE}/risks/${id}/approve`, {});
  }
  rejectRisk(id: number, reason: string): Observable<RiskDto> {
    return this.http.post<RiskDto>(`${BASE}/risks/${id}/reject`, { reason });
  }

  // ---- Master data ----
  categories(): Observable<Named[]> {
    return this.http.get<Named[]>(`${BASE}/categories`);
  }
  departments(): Observable<Named[]> {
    return this.http.get<Named[]>(`${BASE}/departments`);
  }
  createCategory(name: string) { return this.http.post<Named>(`${BASE}/categories`, { name }); }
  updateCategory(id: number, name: string) { return this.http.put<Named>(`${BASE}/categories/${id}`, { name }); }
  deleteCategory(id: number) { return this.http.delete<void>(`${BASE}/categories/${id}`); }
  createDepartment(name: string) { return this.http.post<Named>(`${BASE}/departments`, { name }); }
  updateDepartment(id: number, name: string) { return this.http.put<Named>(`${BASE}/departments/${id}`, { name }); }
  deleteDepartment(id: number) { return this.http.delete<void>(`${BASE}/departments/${id}`); }

  // ---- Dashboard ----
  dashboard(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(`${BASE}/dashboard/summary`);
  }

  // ---- Users (admin) ----
  users(): Observable<UserDto[]> {
    return this.http.get<UserDto[]>(`${BASE}/users`);
  }
  createUser(body: CreateUserRequest): Observable<UserDto> {
    return this.http.post<UserDto>(`${BASE}/users`, body);
  }
  updateUser(id: number, body: UpdateUserRequest): Observable<UserDto> {
    return this.http.put<UserDto>(`${BASE}/users/${id}`, body);
  }
}
