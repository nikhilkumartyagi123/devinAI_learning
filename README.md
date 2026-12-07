# devinAI_learning

Repo created to understand the use of Devin to build an example project: an **Employee Management System**.

- `backend/` — ASP.NET Core Web API (.NET 8) + Entity Framework Core (SQLite)
- `frontend/` — React + TypeScript (Vite)

## Prerequisites

- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [Node.js](https://nodejs.org/) 18+ and npm

## Backend

```bash
cd backend/EmployeeManagement.Api
dotnet run
```

- API runs at **http://localhost:5000** (see `Properties/launchSettings.json`).
- Swagger UI: http://localhost:5000/swagger
- The SQLite database (`employees.db`) is created and seeded automatically on first start (`EnsureCreated`). Delete the file to reset the data.
- CORS allows the Vite dev server at `http://localhost:5173` (configurable via `Cors:AllowedOrigins` in `appsettings.json`).

Build the whole solution with `cd backend && dotnet build`.

## Frontend

```bash
cd frontend
npm install
npm run dev
```

- App runs at **http://localhost:5173**.
- The API base URL comes from `VITE_API_BASE_URL` (defaults to `http://localhost:5000`). To override it, copy `.env.example` to `.env.local` and edit it.
- Production build: `npm run build` · Lint: `npm run lint`

## API endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/employees?departmentId={id}&search={text}` | List employees; both query params optional. `search` matches first/last name, email or role. |
| GET | `/api/employees/{id}` | Get an employee (404 if missing) |
| POST | `/api/employees` | Create an employee (201; 400 on validation error; 409 on duplicate email) |
| PUT | `/api/employees/{id}` | Update an employee (200; 400/404/409) |
| DELETE | `/api/employees/{id}` | Delete an employee (204; 404) |
| GET | `/api/departments` | List departments with employee counts |
| GET | `/api/departments/{id}` | Get a department (404 if missing) |
| POST | `/api/departments` | Create a department (201; 409 on duplicate name) |
| PUT | `/api/departments/{id}` | Rename a department (200; 404/409) |
| DELETE | `/api/departments/{id}` | Delete a department (204; 409 if it still has employees) |

Employee request body:

```json
{
  "firstName": "Jane",
  "lastName": "Doe",
  "email": "jane.doe@example.com",
  "phone": "555-0199",
  "role": "Engineer",
  "salary": 90000,
  "hireDate": "2024-01-15",
  "departmentId": 1
}
```

Department request body: `{ "name": "Legal" }`
