import type { Department, DepartmentInput, Employee, EmployeeInput } from '../types';

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000').replace(/\/$/, '');

interface ProblemDetails {
  title?: string;
  detail?: string;
  errors?: Record<string, string[]>;
}

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...init?.headers },
  });

  if (!response.ok) {
    throw new ApiError(response.status, await errorMessage(response));
  }

  return response.status === 204 ? (undefined as T) : ((await response.json()) as T);
}

async function errorMessage(response: Response): Promise<string> {
  try {
    const problem = (await response.json()) as ProblemDetails;
    if (problem.errors) {
      return Object.values(problem.errors).flat().join(' ');
    }
    return problem.detail ?? problem.title ?? `Request failed (${response.status})`;
  } catch {
    return `Request failed (${response.status})`;
  }
}

export interface EmployeeFilters {
  departmentId?: number;
  search?: string;
}

export const employeesApi = {
  list(filters: EmployeeFilters = {}) {
    const params = new URLSearchParams();
    if (filters.departmentId) params.set('departmentId', String(filters.departmentId));
    if (filters.search?.trim()) params.set('search', filters.search.trim());
    const query = params.toString();
    return request<Employee[]>(`/api/employees${query ? `?${query}` : ''}`);
  },
  get: (id: number) => request<Employee>(`/api/employees/${id}`),
  create: (input: EmployeeInput) =>
    request<Employee>('/api/employees', { method: 'POST', body: JSON.stringify(input) }),
  update: (id: number, input: EmployeeInput) =>
    request<Employee>(`/api/employees/${id}`, { method: 'PUT', body: JSON.stringify(input) }),
  remove: (id: number) => request<void>(`/api/employees/${id}`, { method: 'DELETE' }),
};

export const departmentsApi = {
  list: () => request<Department[]>('/api/departments'),
  get: (id: number) => request<Department>(`/api/departments/${id}`),
  create: (input: DepartmentInput) =>
    request<Department>('/api/departments', { method: 'POST', body: JSON.stringify(input) }),
  update: (id: number, input: DepartmentInput) =>
    request<Department>(`/api/departments/${id}`, { method: 'PUT', body: JSON.stringify(input) }),
  remove: (id: number) => request<void>(`/api/departments/${id}`, { method: 'DELETE' }),
};
