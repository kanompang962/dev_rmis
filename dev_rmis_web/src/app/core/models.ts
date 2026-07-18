export type UserRole = 'Staff' | 'Approver' | 'Admin';
export type RiskStatus = 'Draft' | 'Submitted' | 'Approved' | 'Rejected';
export type RiskLevel = 'None' | 'Low' | 'Medium' | 'High' | 'Extreme';

export interface UserDto {
  id: number;
  email: string;
  fullName: string;
  role: UserRole;
  departmentId: number | null;
  departmentName: string | null;
  isActive: boolean;
}

export interface LoginResponse {
  token: string;
  user: UserDto;
}

export interface Named {
  id: number;
  name: string;
}

export interface RiskDto {
  id: number;
  title: string;
  description: string | null;
  cause: string | null;
  impactDescription: string | null;
  categoryId: number;
  categoryName: string | null;
  departmentId: number;
  departmentName: string | null;
  createdById: number;
  createdByName: string | null;
  likelihood: number;
  impact: number;
  score: number;
  level: RiskLevel;
  status: RiskStatus;
  rejectReason: string | null;
  approvedByName: string | null;
  approvedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RiskUpsert {
  title: string;
  description: string | null;
  cause: string | null;
  impactDescription: string | null;
  categoryId: number;
  departmentId: number;
  likelihood: number;
  impact: number;
}

export interface CountItem {
  key: string;
  count: number;
}

export interface MatrixCell {
  likelihood: number;
  impact: number;
  count: number;
}

export interface DashboardSummary {
  total: number;
  byStatus: CountItem[];
  byLevel: CountItem[];
  byCategory: CountItem[];
  matrix: MatrixCell[];
}

export interface CreateUserRequest {
  email: string;
  password: string;
  fullName: string;
  role: UserRole;
  departmentId: number | null;
}

export interface UpdateUserRequest {
  fullName: string;
  role: UserRole;
  departmentId: number | null;
  isActive: boolean;
}

export function levelColor(level: RiskLevel): string {
  switch (level) {
    case 'Low': return 'bg-green-100 text-green-800';
    case 'Medium': return 'bg-yellow-100 text-yellow-800';
    case 'High': return 'bg-orange-100 text-orange-800';
    case 'Extreme': return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-600';
  }
}

export function statusColor(status: RiskStatus): string {
  switch (status) {
    case 'Draft': return 'bg-gray-100 text-gray-700';
    case 'Submitted': return 'bg-blue-100 text-blue-800';
    case 'Approved': return 'bg-green-100 text-green-800';
    case 'Rejected': return 'bg-red-100 text-red-800';
  }
}

export function statusLabel(status: RiskStatus): string {
  switch (status) {
    case 'Draft': return 'ร่าง';
    case 'Submitted': return 'รออนุมัติ';
    case 'Approved': return 'อนุมัติแล้ว';
    case 'Rejected': return 'ตีกลับ';
  }
}
