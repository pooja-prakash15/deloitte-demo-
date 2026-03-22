## EventZen (Full Stack MVP)

This repo contains a simple, submission-friendly full-stack app for EventZen:

- **Frontend**: React (Vite) + Material UI
- **Backend**:
  - **Spring Boot**: User/Auth (JWT + roles)
  - **Node/Express**: Venues, Vendors, Events, Bookings (admin approve/reject), Attendees
- **Database**: MySQL

### Prerequisites

- Node.js LTS
- Java 17+
- Maven (needed to run Spring Boot)
- MySQL Server running locally (Workbench is fine)

If Maven is not installed, on Windows you can use:

```bash
winget install Apache.Maven
```

### 1) Create database

Create a database named `eventzen` in MySQL Workbench.

Then run the schema:

- `database/schema.sql`

### 2) Configure environment variables

Copy these files and fill values (especially `DB_PASSWORD` and `JWT_SECRET`):

- `backend/auth-service/.env.example` → `backend/auth-service/.env`
- `backend/core-service/.env.example` → `backend/core-service/.env`
- `frontend/web/.env.example` → `frontend/web/.env`

Important:
- Use the **same** `JWT_SECRET` in both backend services.

### 3) Run the backends

Auth service (Spring Boot):

```bash
cd backend/auth-service
mvn spring-boot:run
```

Core service (Node):

```bash
cd backend/core-service
npm install
npm run dev
```

### 4) Run the frontend

```bash
cd frontend/web
npm install
npm run dev
```

Open the app URL shown in the terminal (usually `http://localhost:5173`).

### Default ports

- Auth service: `http://localhost:8081`
- Core service: `http://localhost:8082`
- Frontend: `http://localhost:5173`

