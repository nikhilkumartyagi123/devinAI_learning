import { useState, type FormEvent } from 'react';
import type { Department, Employee, EmployeeInput } from '../types';
import Modal from './Modal';

interface EmployeeFormProps {
  employee: Employee | null;
  departments: Department[];
  onSubmit: (input: EmployeeInput) => Promise<void>;
  onClose: () => void;
}

interface FormState {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: string;
  salary: string;
  hireDate: string;
  departmentId: string;
}

function todayLocal(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function initialState(employee: Employee | null, departments: Department[]): FormState {
  if (employee) {
    return {
      firstName: employee.firstName,
      lastName: employee.lastName,
      email: employee.email,
      phone: employee.phone,
      role: employee.role,
      salary: String(employee.salary),
      hireDate: employee.hireDate.slice(0, 10),
      departmentId: String(employee.departmentId),
    };
  }
  return {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    role: '',
    salary: '',
    hireDate: todayLocal(),
    departmentId: departments[0] ? String(departments[0].id) : '',
  };
}

export default function EmployeeForm({ employee, departments, onSubmit, onClose }: EmployeeFormProps) {
  const [form, setForm] = useState<FormState>(() => initialState(employee, departments));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = (field: keyof FormState) => (event: { target: { value: string } }) =>
    setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await onSubmit({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.phone,
        role: form.role,
        salary: Number(form.salary) || 0,
        hireDate: form.hireDate,
        departmentId: Number(form.departmentId),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save employee.');
      setSaving(false);
    }
  };

  return (
    <Modal title={employee ? 'Edit employee' : 'Add employee'} onClose={onClose}>
      <form className="form" onSubmit={handleSubmit}>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="form-grid">
          <label>
            First name
            <input value={form.firstName} onChange={update('firstName')} required maxLength={100} autoFocus />
          </label>
          <label>
            Last name
            <input value={form.lastName} onChange={update('lastName')} required maxLength={100} />
          </label>
          <label>
            Email
            <input type="email" value={form.email} onChange={update('email')} required maxLength={200} />
          </label>
          <label>
            Phone
            <input type="tel" value={form.phone} onChange={update('phone')} maxLength={50} />
          </label>
          <label>
            Role
            <input value={form.role} onChange={update('role')} maxLength={100} />
          </label>
          <label>
            Salary
            <input type="number" min={0} step="0.01" value={form.salary} onChange={update('salary')} required />
          </label>
          <label>
            Hire date
            <input type="date" value={form.hireDate} onChange={update('hireDate')} required />
          </label>
          <label>
            Department
            <select value={form.departmentId} onChange={update('departmentId')} required>
              <option value="" disabled>
                Select a department
              </option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="modal-actions">
          <button type="button" className="button button-secondary" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" className="button" disabled={saving}>
            {saving ? 'Saving…' : employee ? 'Save changes' : 'Add employee'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
