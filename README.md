## TaskManagementSystem

Modern full-stack task management app with a clean Kanban experience, secure authentication/authorization, and a layered backend (Domain, Application, Infrastructure, API). Drag and drop tasks across columns with optimistic updates and responsive UI.

### Features
- Authentication: JWT-based login, protected API routes
- Role-based authorization
  - Manager: full CRUD on tasks/projects/users, change status
  - Team Member: view and update status of assigned tasks only
- Tasks
  - Kanban board with drag & drop between To Do / In Progress / Completed
  - List view with sorting and filters (search, status, priority)
  - Task create/edit/delete (manager), status update (manager or assignee)
  - Assignee, project, priority, due date, completed date
- Projects
  - Create/update/delete (manager)
  - Visibility derived by membership (users with assigned tasks on project)
- Users
  - Create/update/delete (manager)
  - Change password (self)
- UI/UX: Responsive, animations, hover/drag overlays

### Tech Stack
- Frontend: React 19, TypeScript, Vite, MUI, Framer Motion, @dnd-kit (drag & drop), Axios
- Backend: ASP.NET Core implementing Clean Architecture (Domain, Application, Infrastructure, API), CQRS with MediatR, EF Core, JWT Auth
- Database: EF Core (provider configured in `Infrastructure`), dev migrations and seeding
- Tests: xUnit, Moq, EF Core InMemory, FluentAssertions

### Requirements
- .NET 9 SDK
- Node.js 20+
- Docker Desktop
- Git (optional but recommended)
- Windows PowerShell, macOS Terminal, or Linux shell

Environment variables
- Frontend: `VITE_API_URL` (e.g., `http://localhost:5000/api`)
- Backend: connection strings and JWT settings in `BackEnd/TaskManagement.API/appsettings*.json`

### Roles and Capabilities
The table below is adapted from the former `docs/security/role-capabilities.md` (now consolidated into this README).

| Area / Action | Manager | TeamMember |
| --- | --- | --- |
| Access Dashboard | ✅ | ✅ |
| Access Tasks | ✅ | ✅ (only assigned tasks) |
| View Task | ✅ | ✅ (only assigned tasks) |
| List Tasks | ✅ | ✅ (only assigned tasks) |
| Create Task | ✅ | ❌ |
| Edit Task | ✅ | ❌ |
| Delete Task | ✅ | ❌ |
| Change Task Status | ✅ | ✅ (assigned only; ToDo/InProgress/Completed) |
| Access Projects | ✅ | ✅ (derived by membership) |
| View Project | ✅ | ✅ (derived) |
| List Projects | ✅ | ✅ (derived) |
| Create Project | ✅ | ❌ |
| Edit Project | ✅ | ❌ |
| Delete/Archive Project | ✅ | ❌ |
| Access Users | ✅ | ❌ |
| Manage Users & Roles | ✅ | ❌ |
| Access Settings | ✅ | ✅ (Logout + Change Password) |
| Change Password | ✅ | ✅ |
| Global Configuration | ✅ | ❌ |

### Backend APIs (high level)
- `POST /api/auth/login` → JWT
- `POST /api/auth/change-password` (auth)
- `GET /api/tasks` (filters: q, status, assigneeId, priority)
- `GET /api/tasks/{id}`
- `POST /api/tasks` (Manager)
- `PUT /api/tasks/{id}` (Manager)
- `DELETE /api/tasks/{id}` (Manager)
- `PUT /api/tasks/{id}/status` (AssignedToUserOrManager)
- `GET /api/projects`, `GET /api/projects/{id}`, `POST/PUT/DELETE /api/projects` (Manager)
- `GET /api/users`, `GET /api/users/{id}`, `POST/PUT/DELETE /api/users` (Manager)

### Local Development
1) Backend
- Configure `BackEnd/TaskManagement.API/appsettings.Development.json` (DB and JWT)
- Start API:
```bash
cd BackEnd/TaskManagement.API
dotnet run
```

2) Frontend
```bash
cd FrontEnd/task-management-web
npm install
npm run dev
```
Set `VITE_API_URL` in `FrontEnd/task-management-web/.env` (e.g., http://localhost:5000/api)

### Developer Setup Checklist
- Install .NET 9 SDK, Node.js 20+, Docker Desktop
- Set `VITE_API_URL` to your API URL
- Ensure SQL Server is available (via Docker compose below)
- Use EF CLI to manage migrations without running the API locally (design-time factory supported)

### Migrations & Database Update (EF Core CLI)
You can create and apply migrations from the terminal using the design-time `ApplicationDbContextFactory` (no API run required). Run commands from the `BackEnd` directory:

```bash
# 1) Ensure SQL Server is running (via docker compose below)

# 2) Create a new migration (example name: AuthCreate)
dotnet ef migrations add Initial -p src/TaskManagement.Infrastructure -s TaskManagement.API -o Persistence/Migrations

# 3) Apply migrations to the database
dotnet ef database update -p src/TaskManagement.Infrastructure -s TaskManagement.API
```

When running the API inside Docker compose, migrations and seeding are also applied automatically on startup via the following code in `Program.cs`:

```csharp
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    db.Database.Migrate();
    var config = scope.ServiceProvider.GetRequiredService<IConfiguration>();
    DbSeeder.Seed(db, config);
}
```

### Docker (API + SQL Server)
We provide a compose file under `BackEnd/docker-compose.yml` that runs SQL Server and the API.

Steps:
```bash
cd BackEnd
# build API image and start stack
docker compose up -d --build

# API: http://localhost:5000 (container exposes 8080 -> 5000)
# SQL Server: localhost:1433 (see SA password in compose)
```

To stop and clean volumes:
```bash
docker compose down -v
```

### Drag & Drop (Kanban)
- Implemented with `@dnd-kit`
- Columns are droppable; cards are sortable within a column
- Optimistic updates on drop, with rollback and toast error on failure
- Endpoint used for status change: `PUT /api/tasks/{id}/status`
- Permissions enforced: Manager or assigned Team Member

### Testing
- Unit tests in `BackEnd/tests`
  - Application layer tests (xUnit + EF InMemory + Moq) validate status-change rules
```bash
# run only application tests
dotnet test BackEnd/tests/TaskManagement.Application.Tests/TaskManagement.Application.Tests.csproj --nologo

# run all tests
dotnet test --nologo
```

### Seeded Dev Accounts
- manager@example.com / Password123! (Manager)
- member@example.com / Password123! (TeamMember)

### Project Structure
- `BackEnd/src`: Domain, Application (CQRS), Infrastructure, API
- `BackEnd/tests`: xUnit test projects for API/Application/Domain
- `FrontEnd/task-management-web`: React app

### License
MIT
