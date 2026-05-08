# TaskFlow — Team Task Manager

A full-stack team collaboration tool built with React, Express.js, and MongoDB. Manage projects, assign tasks, track progress with role-based access control, and visualize your team's productivity.

Live URL: https://team-task-manager-production-a27c.up.railway.app/projects

![TaskFlow Dashboard](https://img.shields.io/badge/Status-Production_Ready-brightgreen) ![Node.js](https://img.shields.io/badge/Node.js-22.x-green) ![React](https://img.shields.io/badge/React-19-blue) ![MongoDB](https://img.shields.io/badge/MongoDB-7.x-green)

---

## 🚀 Features

- **Authentication & Authorization** — JWT-based login/signup with role-based access control (Admin/Member)
- **Project Management** — Create, update, delete projects with team member management
- **Task Management** — Full CRUD with status tracking, due dates, and assignee management
- **Kanban Board** — Drag-and-drop task management across Todo, In Progress, and Done columns
- **Dashboard** — Real-time stats with charts (Recharts), completion rates, and overdue tracking
- **Dark/Light Mode** — System-aware theme with manual toggle
- **Responsive Design** — Mobile-first UI with Tailwind CSS
- **Input Validation** — Server-side validation with express-validator
- **Security** — Helmet, bcrypt password hashing, JWT token auth

---

## 🧱 Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19 + Vite + Tailwind CSS v3 |
| Backend | Node.js + Express.js |
| Database | MongoDB (Mongoose ODM) |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Charts | Recharts |
| Icons | Lucide React |
| DnD | @hello-pangea/dnd |

---

## 📁 Project Structure

```
Team Task Manager/
├── client/                  # React frontend (Vite)
│   ├── src/
│   │   ├── api/             # Axios API helpers
│   │   ├── components/      # Reusable UI components
│   │   ├── context/         # Auth & Theme contexts
│   │   ├── pages/           # Page components
│   │   ├── App.jsx          # Root component with routing
│   │   └── index.css        # Tailwind + custom styles
│   └── ...
├── server/                  # Express.js backend
│   ├── config/              # Database config
│   ├── controllers/         # Route handlers
│   ├── middleware/           # Auth & role-check middleware
│   ├── models/              # Mongoose schemas
│   ├── routes/              # Express routes
│   ├── validators/          # Input validation rules
│   ├── server.js            # Entry point
│   └── seed.js              # Demo data seeder
└── README.md
```

---

## ⚙️ Setup Instructions

### Prerequisites
- Node.js 18+ and npm
- MongoDB (local or Atlas)

### 1. Clone the repository
```bash
git clone <repo-url>
cd "Team Task Manager"
```

### 2. Server setup
```bash
cd server
npm install
```

Create a `.env` file:
```env
MONGO_URI=mongodb://localhost:27017/team-task-manager
JWT_SECRET=your_super_secret_jwt_key_change_this
PORT=5000
NODE_ENV=development
```

### 3. Client setup
```bash
cd client
npm install
```

### 4. Seed the database (optional)
```bash
cd server
npm run seed
```

This creates demo accounts:
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@taskflow.com | admin123 |
| Member | alice@taskflow.com | alice123 |
| Member | bob@taskflow.com | bob123 |

### 5. Run development servers
```bash
# Terminal 1 — Backend
cd server
npm run dev

# Terminal 2 — Frontend
cd client
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## 🔗 API Documentation

### Auth Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/signup` | No | Register new user |
| POST | `/api/auth/login` | No | Login and get JWT |
| GET | `/api/auth/me` | Yes | Get current user profile |
| GET | `/api/auth/users` | Yes | List all users |

### Project Endpoints

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| POST | `/api/projects` | Yes | Admin | Create project |
| GET | `/api/projects` | Yes | Any | List user's projects |
| GET | `/api/projects/:id` | Yes | Any | Get project details |
| PUT | `/api/projects/:id` | Yes | Admin | Update project |
| DELETE | `/api/projects/:id` | Yes | Admin | Delete project + tasks |
| POST | `/api/projects/:id/members` | Yes | Admin | Add member |
| DELETE | `/api/projects/:id/members/:userId` | Yes | Admin | Remove member |

### Task Endpoints

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| POST | `/api/tasks` | Yes | Admin | Create task |
| GET | `/api/tasks` | Yes | Any | List tasks (filterable) |
| GET | `/api/tasks/dashboard` | Yes | Any | Dashboard statistics |
| GET | `/api/tasks/:id` | Yes | Any | Get task details |
| PUT | `/api/tasks/:id` | Yes | Any* | Update task |
| DELETE | `/api/tasks/:id` | Yes | Admin | Delete task |

*Members can only update task status (todo → in-progress → done).

---

## 🌐 Railway Deployment

### 1. Build the frontend
```bash
cd client
npm run build
```

### 2. Copy build to server
```bash
# Copy client/dist contents to server/public
mkdir server/public
cp -r client/dist/* server/public/
```

### 3. Deploy to Railway
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
railway login
cd server
railway init
railway up
```

### 4. Set environment variables in Railway
- `MONGO_URI` — Your MongoDB Atlas connection string
- `JWT_SECRET` — A secure random string
- `NODE_ENV` — `production`
- `PORT` — `5000` (or let Railway assign)

---

## 🔐 User Roles

### Admin
- Create, update, delete projects
- Add/remove project members
- Create, update, delete tasks
- Assign tasks to team members
- View all projects and tasks

### Member
- View assigned projects and tasks
- Update task status (Todo → In Progress → Done)
- View dashboard with personal task stats

---

## 📜 License

MIT
