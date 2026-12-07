import { useCallback, useEffect, useState } from 'react';
import { departmentsApi } from './api/client';
import DepartmentManager from './components/DepartmentManager';
import EmployeeList from './components/EmployeeList';
import type { Department } from './types';

export default function App() {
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
    <div className="app">
      <header className="app-header">
        <h1>Employee Management</h1>
      </header>
      <main className="layout">
        <EmployeeList
          departments={departments}
          reloadToken={employeesReloadToken}
          onEmployeesChanged={() => void loadDepartments()}
        />
        <DepartmentManager departments={departments} error={departmentsError} onChanged={handleDepartmentsChanged} />
      </main>
    </div>
  );
}
