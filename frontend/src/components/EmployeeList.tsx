import { useEffect, useState } from 'react';
import { employeesApi } from '../api/client';
import type { Department, Employee, EmployeeInput } from '../types';
import ConfirmDialog from './ConfirmDialog';
import EmployeeForm from './EmployeeForm';

interface EmployeeListProps {
  departments: Department[];
  reloadToken: number;
  onEmployeesChanged: () => void;
}

const currency = new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

export default function EmployeeList({ departments, reloadToken, onEmployeesChanged }: EmployeeListProps) {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [search, setSearch] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [editing, setEditing] = useState<Employee | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<Employee | null>(null);
  const activeDepartmentId = departments.some((d) => String(d.id) === departmentId) ? departmentId : '';

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
      setLoading(true);
      employeesApi
        .list({ search, departmentId: activeDepartmentId ? Number(activeDepartmentId) : undefined })
        .then((data) => {
          if (!cancelled) {
            setEmployees(data);
            setError(null);
          }
        })
        .catch((err: unknown) => {
          if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load employees.');
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search, activeDepartmentId, reloadKey, reloadToken]);

  const refresh = () => {
    setReloadKey((k) => k + 1);
    onEmployeesChanged();
  };

  const handleSave = async (input: EmployeeInput) => {
    if (editing) {
      await employeesApi.update(editing.id, input);
    } else {
      await employeesApi.create(input);
    }
    setEditing(undefined);
    refresh();
  };

  const handleDelete = async () => {
    if (!deleting) return;
    await employeesApi.remove(deleting.id);
    setDeleting(null);
    refresh();
  };

  return (
    <section className="card">
      <div className="card-header">
        <h2>Employees</h2>
        <button type="button" className="button" onClick={() => setEditing(null)} disabled={departments.length === 0}>
          + Add employee
        </button>
      </div>

      <div className="toolbar">
        <input
          type="search"
          placeholder="Search by name, email or role…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search employees"
        />
        <select value={activeDepartmentId} onChange={(e) => setDepartmentId(e.target.value)} aria-label="Filter by department">
          <option value="">All departments</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Role</th>
              <th>Department</th>
              <th className="numeric">Salary</th>
              <th>Hire date</th>
              <th aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {employees.map((e) => (
              <tr key={e.id}>
                <td>
                  {e.firstName} {e.lastName}
                </td>
                <td>{e.email}</td>
                <td>{e.phone}</td>
                <td>{e.role}</td>
                <td>{e.departmentName}</td>
                <td className="numeric">{currency.format(e.salary)}</td>
                <td>{new Date(e.hireDate).toLocaleDateString()}</td>
                <td className="actions">
                  <button type="button" className="button button-small button-secondary" onClick={() => setEditing(e)}>
                    Edit
                  </button>
                  <button type="button" className="button button-small button-danger" onClick={() => setDeleting(e)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {!loading && employees.length === 0 && (
              <tr>
                <td colSpan={8} className="empty">
                  No employees found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {loading && <p className="muted">Loading…</p>}

      {editing !== undefined && (
        <EmployeeForm
          employee={editing}
          departments={departments}
          onSubmit={handleSave}
          onClose={() => setEditing(undefined)}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete employee"
          message={`Are you sure you want to delete ${deleting.firstName} ${deleting.lastName}? This cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </section>
  );
}
