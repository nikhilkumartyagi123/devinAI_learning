import { useCallback, useEffect, useState } from 'react';
import { clearSession, departmentsApi, getSession, onUnauthorized } from './api/client';
import DepartmentManager from './components/DepartmentManager';
import EmployeeList from './components/EmployeeList';
import LoginForm from './components/LoginForm';
import type { Department, Session } from './types';

export default function App() {
  const [session, setSession] = useState<Session | null>(getSession);

  useEffect(() => onUnauthorized(() => setSession(null)), []);

  const logout = () => {
    clearSession();
    setSession(null);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Employee Management</h1>
        {session && (
          <div className="user-menu">
            <span>Signed in as {session.username}</span>
            <button type="button" className="button button-small button-secondary" onClick={logout}>
              Log out
            </button>
          </div>
        )}
      </header>
      {session ? <Dashboard /> : <LoginForm onLoggedIn={setSession} />}
    </div>
  );
}

function Dashboard() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [departmentsError, setDepartmentsError] = useState<string | null>(null);
  const [employeesReloadToken, setEmployeesReloadToken] = useState(0);

  const loadDepartments = useCallback(async () => {
    try {
      setDepartments(await departmentsApi.list());
      setDepartmentsError(null);
    } catch (err) {
      setDepartmentsError(err instanceof Error ? err.message : 'Failed to load departments.');
    }
  }, []);

  const handleDepartmentsChanged = useCallback(async () => {
    await loadDepartments();
    setEmployeesReloadToken((t) => t + 1);
  }, [loadDepartments]);

  useEffect(() => {
    void loadDepartments();
  }, [loadDepartments]);

  return (
    <main className="layout">
      <EmployeeList
        departments={departments}
        reloadToken={employeesReloadToken}
        onEmployeesChanged={() => void loadDepartments()}
      />
      <DepartmentManager departments={departments} error={departmentsError} onChanged={handleDepartmentsChanged} />
    </main>
  );
}
