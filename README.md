# Student Management System — DevOps CI/CD Capstone

A full-stack Student Management System built as a DevOps capstone project. The app itself (React + Express + PostgreSQL) is the workload; the focus is on how it is built, tested, containerised and deployed with **Git, GitHub Actions, Docker, Kubernetes and Ansible**.

[![CI](https://github.com/UditAnand85/DevOps-CI-CD-Capstone_Project/actions/workflows/ci.yml/badge.svg)](https://github.com/UditAnand85/DevOps-CI-CD-Capstone_Project/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## Features

**Students**
- Activate an account on first visit ("New here?") using the email a teacher registered
- Log in with username or email (JWT authentication)
- Dashboard with profile and semester details
- Weekly timetable, enrolled courses and attendance records

**Teachers**
- Add, edit and delete students, or bulk-import them from a CSV / Excel file
- Manage courses, semesters and course enrolments
- Conflict-free weekly timetable
- Mark attendance per course and date, and view attendance history

**Backend hardening**
- Helmet security headers, CORS allow-list, rate limiting (100 requests / 15 min per IP)
- Input validation with Zod and centralised error handling
- `/health` endpoint used by Docker and Kubernetes health checks

## Tech stack

| Layer | Tools |
|-------|-------|
| Frontend | React 19, Vite, React Router, Axios, served by Nginx |
| Backend | Node.js, Express, Drizzle ORM, JWT, bcrypt, Multer, ExcelJS |
| Database | PostgreSQL (e.g. Supabase) |
| CI | GitHub Actions |
| Containers | Docker, Docker Compose |
| Orchestration | Kubernetes |
| Automation | Ansible |

## Project structure

```
.
├── backend/              Express REST API (Drizzle ORM, JWT auth)
│   └── src/
│       ├── controllers/  Request handlers (student, teacher, auth)
│       ├── db/           Schema, migrations, seed script
│       ├── middleware/   Auth, uploads, error handling
│       ├── routes/       /api/auth, /api/student, /api/teacher
│       └── services/     Timetable and enrolment logic
├── frontend/             React + Vite single-page app, Nginx config
├── k8s/                  Kubernetes namespace, deployments and services
├── ansible/              Playbook that builds images and deploys to Kubernetes
├── test_data/            Sample student CSV / Excel files for import
├── .github/workflows/    CI pipeline
├── docker-compose.yml
└── DEPLOYMENT.md         Detailed Docker / Kubernetes / Ansible guide
```

## Architecture

```
Browser ──► Nginx (frontend container, :80)
              ├── /          → React static build
              └── /api, /health → Express backend (:3000) ──► PostgreSQL
```

## Getting started (local development)

### Prerequisites
- Node.js 22+
- A PostgreSQL database (local or hosted, e.g. Supabase)

### 1. Install dependencies
```bash
npm run install:all
```

### 2. Configure the backend
Create `backend/.env`:
```env
DATABASE_URL=postgresql://user:password@host:5432/student_management
JWT_SECRET=a-random-secret-of-at-least-32-characters
CORS_ORIGIN=http://localhost:5173
```

### 3. Create the schema and seed demo data
```bash
npm run db:push   # apply the Drizzle schema to the database
npm run seed      # create demo teachers, semesters, courses and timetables
```

Demo teacher accounts are defined in `backend/src/db/seed.js`.

### 4. Run the app
```bash
npm run backend    # API on http://localhost:3000
npm run frontend   # UI on  http://localhost:5173 (proxies /api to the backend)
```

## Environment variables

| Variable | Used by | Description |
|----------|---------|-------------|
| `DATABASE_URL` | backend | PostgreSQL connection string (required) |
| `JWT_SECRET` | backend | Secret for signing tokens, 32+ characters (required) |
| `JWT_EXPIRES_IN` | backend | Token lifetime, default `7d` |
| `PORT` | backend | API port, default `3000` |
| `CORS_ORIGIN` | backend | Comma-separated allowed origins |
| `TRUST_PROXY_HOPS` | backend | Number of reverse proxies in front of the API (set to `1` behind Nginx) |
| `WEB_PORT` | compose | Host port for the frontend, default `8080` |

See [`.env.example`](.env.example) for a starting point.

## API overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| POST | `/api/auth/login`, `/api/auth/student/login` | Student login |
| POST | `/api/auth/teacher/login` | Teacher login |
| POST | `/api/auth/student/check-enrollment` | Check a student email before activation |
| POST | `/api/auth/student/activate` | Set a password on first login |
| GET | `/api/student/profile` | Logged-in student's profile |
| GET | `/api/student/timetable` | Student's weekly timetable |
| GET | `/api/student/courses` | Student's enrolled courses |
| GET | `/api/student/attendance` | Student's attendance records |
| GET / POST / PUT / DELETE | `/api/teacher/students` | Manage students |
| POST | `/api/teacher/students/import` | Bulk-import students from CSV / Excel |
| GET / POST / PUT / DELETE | `/api/teacher/courses` | Manage courses |
| GET | `/api/teacher/semesters`, `/api/teacher/teachers` | Lookup data |
| GET | `/api/teacher/enrollments` | Course enrolments |
| GET | `/api/teacher/timetable` | All timetables |
| GET | `/api/teacher/attendance/students` | Students in a course |
| GET / POST | `/api/teacher/attendance` | Attendance history / save attendance |

Student and teacher routes require an `Authorization: Bearer <token>` header.

## DevOps pipeline

### Continuous integration (GitHub Actions)
[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on every push and pull request to `main`, with four parallel jobs:

1. **Frontend** — `npm ci`, lint with oxlint, production build
2. **Backend** — `npm ci` and a syntax check of every source file
3. **Deployment config** — Ansible playbook syntax check
4. **Container builds** — builds both Docker images with Buildx

### Docker Compose
```bash
cp .env.example .env    # set DATABASE_URL and JWT_SECRET
docker compose up --build -d
```
Open http://localhost:8080. Nginx serves the React build and proxies `/api` and `/health` to the backend.

### Kubernetes
`k8s/` contains a namespace, two replicas each of the backend and frontend, and a `LoadBalancer` service for the frontend. Database credentials come from a Kubernetes secret.

### Ansible
`ansible/deploy.yml` builds both images (optionally pushing them to a registry), creates the namespace and secret, and applies the Kubernetes manifests in one command:
```bash
ansible-galaxy collection install -r ansible/requirements.yml
ansible-playbook ansible/deploy.yml
```

Full step-by-step instructions for all three are in [DEPLOYMENT.md](DEPLOYMENT.md).

## Contributors

- [Udit Anand](https://github.com/UditAnand85)
- Moazzam Ahmad Siddiqui
- Abhishek

## License

This project is licensed under the [MIT License](LICENSE).
