# SeerBharat LMS

A full-stack Learning Management System built with React 19, Vite, Express 5, and Supabase. It supports students, teachers, and super-admins with server-verified JWT authentication, 3-tier RBAC, multi-video courses, and a 65+ API test suite.

## Features

- **JWT Auth & Protected Routing:** Sign up, login, and session persistence with server-side JWT token verification via Supabase (`LoginPage`, `RegisterPage`, `PrivateRoute`).
- **3-Tier RBAC (`student`, `teacher`, `superadmin`):** Enforced on the frontend via React Context (`AuthContext` / `hasAccess`) and on the backend via an Express middleware chain (`protect` + `checkRole`).
- **Role-Based Dashboards:**
  - **Student:** View enrolled courses and access course content and quizzes.
  - **Teacher:** Create, edit, and delete courses they instruct.
  - **Superadmin Console:** Real-time user search (by name, email, ID, or role), role statistics, and per-row or bulk user role updates across the platform.
- **Multi-Video Course Builder & Viewer:** Create and manage courses with multiple YouTube video lessons per course (`/courses`), and watch lessons in `/courses/:courseId`.
- **Quiz Page:** Dedicated quiz interface available at `/quiz`.
- **65+ API Tests (Jest + Supertest):** Comprehensive API test suite covering authentication, authorization, validation, CRUD operations, and edge cases (see [`TEST_SUMMARY.md`](./TEST_SUMMARY.md)).

## Tech Stack

- **Frontend:** React 19, React Router 7, Vite 6, `react-select`
- **Backend:** Node.js, Express 5, `@supabase/supabase-js`, `dotenv`, `cors`
- **Testing & Tooling:** Jest, Supertest, ESLint 9, `concurrently`

## Project Structure

```text
├── public/
│   └── images/                 # Static assets and logos
├── src/
│   ├── components/             # Login, Register, Dashboards, Courses, CourseView, QuizPage
│   ├── server/
│   │   ├── config/             # Supabase client configuration
│   │   ├── controllers/        # Auth, course, and user route handlers
│   │   ├── middleware/         # JWT auth (protect) and 3-tier RBAC (checkRole) middleware
│   │   ├── routes/             # Express route definitions (/api/auth, /api/courses, /api/users)
│   │   ├── utils/              # Error handling middleware
│   │   ├── __tests__/          # 65+ Jest + Supertest API tests
│   │   ├── api.js              # Supabase data & auth service layer
│   │   └── server.js           # Express server entry point (default port 3000)
│   ├── utils/                  # Frontend auth header helpers
│   ├── App.jsx                 # Client router & route guards
│   ├── AuthContext.jsx         # Auth & RBAC state provider
│   └── main.jsx                # React entry point
├── index.html
├── package.json
├── vite.config.js              # Vite config with /api proxy to localhost:3000
├── jest.config.js
└── TEST_SUMMARY.md
```

## Getting Started

### Prerequisites

- Node.js (v18+ recommended)
- A Supabase project with `profile`, `courses`, and `user_courses` tables configured

### Installation

```bash
npm install
```

### Environment Variables

Create a `.env` file in the project root:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
PORT=3000
```

> `PORT` is optional and defaults to `3000`. Vite proxies `/api` requests to `http://localhost:3000` during development.

### Running the Application

Run both the Vite frontend and Express backend concurrently:

```bash
npm run dev
```

Or start them separately:

```bash
npm run start-frontend
npm run start-backend
```

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Run frontend (Vite) and backend (Express) concurrently |
| `npm run start-frontend` | Start the Vite development server |
| `npm run start-backend` | Start the Express API server (`src/server/server.js`) |
| `npm run build` | Build the frontend for production |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across the project |
| `npm test` | Run the Jest test suite |
| `npm run test:watch` | Run Jest in watch mode |
| `npm run test:coverage` | Run Jest with coverage reporting |

## API Endpoints

- **Auth (`/api/auth`):**
  - `POST /api/auth/login` — Sign in a user
  - `POST /api/auth/register` — Register a new user
  - `POST /api/auth/logout` — Sign out
- **Courses (`/api/courses`, JWT protected):**
  - `GET /api/courses` — List courses scoped by role (`superadmin`, `teacher`, `student`)
  - `GET /api/courses/:id` — Get course details by ID
  - `POST /api/courses` — Create a course (`teacher`, `superadmin`)
  - `PUT /api/courses/:id` — Update a course (`teacher` owner, `superadmin`)
  - `DELETE /api/courses/:id` — Delete a course and its enrollments (`teacher` owner, `superadmin`)
- **Users (`/api/users`, JWT protected):**
  - `GET /api/users` — List all users
  - `GET /api/users/:user_id` — Get user by ID
  - `PUT /api/users/:user_id/role` — Update a user's role (`superadmin`)

## Author

**LS Pragun**
