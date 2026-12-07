export interface Department {
  id: number;
  name: string;
  employeeCount: number;
}

export interface DepartmentInput {
  name: string;
}

export interface Employee {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: string;
  salary: number;
  hireDate: string;
  departmentId: number;
  departmentName: string | null;
}

export interface EmployeeInput {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: string;
  salary: number;
  hireDate: string;
  departmentId: number;
}

export interface Session {
  token: string;
  expiresAt: string;
  username: string;
}
