import type { Department, DepartmentInput, Employee, EmployeeInput, Session } from '../types';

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

const SESSION_KEY = 'employee-management.session';
const LOGIN_PATH = '/api/auth/login';
const unauthorizedListeners = new Set<() => void>();

// Storage access can throw (e.g. blocked by browser policy); fall back to an in-memory session.
let memorySession: string | null = null;

function readStoredSession(): string | null {
  try {
    return localStorage.getItem(SESSION_KEY) ?? memorySession;
  } catch {
    return memorySession;
  }
}

function writeStoredSession(value: string | null) {
  try {
    if (value === null) localStorage.removeItem(SESSION_KEY);
    else localStorage.setItem(SESSION_KEY, value);
    // Storage is authoritative once written, so logout in another tab takes effect here too.
    memorySession = null;
  } catch {
    memorySession = value;
  }
}

export function getSession(): Session | null {
  try {
    const raw = readStoredSession();
    const session = raw ? (JSON.parse(raw) as Session) : null;
    if (session && new Date(session.expiresAt).getTime() > Date.now()) return session;
  } catch {
    // Ignore malformed storage and treat it as signed out.
  }
  writeStoredSession(null);
  return null;
}

export function clearSession() {
  writeStoredSession(null);
}

/** Registers a callback fired when the API rejects the stored token. Returns an unsubscribe function. */
export function onUnauthorized(listener: () => void): () => void {
  unauthorizedListeners.add(listener);
  return () => unauthorizedListeners.delete(listener);
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const session = getSession();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(session ? { Authorization: `Bearer ${session.token}` } : {}),
      ...init?.headers,
    },
  });

  if (response.status === 401 && path !== LOGIN_PATH) {
    clearSession();
    unauthorizedListeners.forEach((listener) => listener());
  }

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

export const authApi = {
  async login(username: string, password: string): Promise<Session> {
    const session = await request<Session>(LOGIN_PATH, {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    writeStoredSession(JSON.stringify(session));
    return session;
  },
};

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
