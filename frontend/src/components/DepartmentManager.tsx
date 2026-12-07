import { useState, type FormEvent } from 'react';
import { departmentsApi } from '../api/client';
import type { Department } from '../types';
import ConfirmDialog from './ConfirmDialog';

interface DepartmentManagerProps {
  departments: Department[];
  error: string | null;
  onChanged: () => Promise<void>;
}

export default function DepartmentManager({ departments, error, onChanged }: DepartmentManagerProps) {
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingName, setEditingName] = useState('');
  const [deleting, setDeleting] = useState<Department | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const run = async (action: () => Promise<unknown>) => {
    setBusy(true);
    setActionError(null);
    try {
      await action();
      await onChanged();
      return true;
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Something went wrong.');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const handleCreate = async (event: FormEvent) => {
    event.preventDefault();
    if (await run(() => departmentsApi.create({ name: newName }))) setNewName('');
  };

  const handleRename = async (event: FormEvent) => {
    event.preventDefault();
    if (editingId === null) return;
    if (await run(() => departmentsApi.update(editingId, { name: editingName }))) setEditingId(null);
  };

  const handleDelete = async () => {
    if (!deleting) return;
    await departmentsApi.remove(deleting.id);
    setDeleting(null);
    await onChanged();
  };

  return (
    <section className="card">
      <div className="card-header">
        <h2>Departments</h2>
      </div>

      <form className="inline-form" onSubmit={handleCreate}>
        <input
          placeholder="New department name"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          required
          maxLength={100}
          aria-label="New department name"
        />
        <button type="submit" className="button" disabled={busy || !newName.trim()}>
          Add
        </button>
      </form>

      {(error || actionError) && <div className="alert alert-error">{actionError ?? error}</div>}

      <ul className="department-list">
        {departments.map((d) => (
          <li key={d.id}>
            {editingId === d.id ? (
              <form className="inline-form" onSubmit={handleRename}>
                <input
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                  required
                  maxLength={100}
                  autoFocus
                  aria-label="Department name"
                />
                <button type="submit" className="button button-small" disabled={busy || !editingName.trim()}>
                  Save
                </button>
                <button type="button" className="button button-small button-secondary" onClick={() => setEditingId(null)}>
                  Cancel
                </button>
              </form>
            ) : (
              <>
                <div>
                  <span className="department-name">{d.name}</span>
                  <span className="badge">
                    {d.employeeCount} {d.employeeCount === 1 ? 'employee' : 'employees'}
                  </span>
                </div>
                <div className="actions">
                  <button
                    type="button"
                    className="button button-small button-secondary"
                    onClick={() => {
                      setEditingId(d.id);
                      setEditingName(d.name);
                      setActionError(null);
                    }}
                  >
                    Rename
                  </button>
                  <button type="button" className="button button-small button-danger" onClick={() => setDeleting(d)}>
                    Delete
                  </button>
                </div>
              </>
            )}
          </li>
        ))}
        {departments.length === 0 && <li className="empty">No departments yet.</li>}
      </ul>

      {deleting && (
        <ConfirmDialog
          title="Delete department"
          message={`Delete the "${deleting.name}" department? Departments that still have employees cannot be deleted.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </section>
  );
}
