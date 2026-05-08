# TaskFlow — Team Task Manager

A full-stack team task management app built with React, Express.js, and MySQL. Create projects, assign tasks, track progress, and manage your team with role-based access control.

---

## Features

- JWT-based login and signup (Admin / Member roles)
- Project management — create, edit, delete, manage members
- Task management — full CRUD with status tracking and due dates
- Kanban board with drag and drop
- Dashboard with charts and stats
- Dark / Light mode
- Responsive design with Tailwind CSS

---

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 19 + Vite + Tailwind CSS |
| Backend | Node.js + Express.js |
| Database | MySQL + Sequelize ORM |
| Auth | JWT + bcryptjs |
| Charts | Recharts |
| Drag & Drop | @hello-pangea/dnd |

---

## Project Structure

```
team_task_manager/
├── client/          # React frontend
│   └── src/
│       ├── api/
│       ├── components/
│       ├── context/
│       └── pages/
└── server/          # Express backend
    ├── config/
    ├── controllers/
    ├── middleware/
    ├── models/
    ├── routes/
    ├── validators/
    ├── seed.js
    └── server.js
```

---

## Local Setup

### Requirements
- Node.js 18+
- MySQL (local or remote)

### 1. Clone the repo

```bash
git clone https://github.com/Sujalgarg84/team_task_manager.git
cd team_task_manager
```

### 2. Create the database

Open MySQL Workbench or any MySQL client and run:

```sql
CREATE DATABASE team_task_manager;
```

### 3. Setup the server

```bash
cd server
npm install
```

Create a `.env` file in the `server/` folder:

```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=team_task_manager
DB_USER=root
DB_PASSWORD=your_mysql_password
JWT_SECRET=some_random_secret_key
PORT=5000
NODE_ENV=development
```

### 4. Seed demo data (optional)

```bash
npm run seed
```

Demo accounts:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@taskflow.com | admin123 |
| Member | alice@taskflow.com | alice123 |
| Member | bob@taskflow.com | bob123 |

### 5. Setup the client

```bash
cd ../client
npm install
```

### 6. Run the app

Terminal 1 — backend:
```bash
cd server
npm run dev
```

Terminal 2 — frontend:
```bash
cd client
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## Deploying to Railway

### 1. Build the frontend

```bash
cd client
npm run build
```

### 2. Copy the build to server

```bash
mkdir -p server/public
cp -r client/dist/* server/public/
```

### 3. Add a MySQL database on Railway

1. Go to [railway.app](https://railway.app) and create a new project
2. Click **Add Service** → **Database** → **MySQL**
3. Once created, click the MySQL service and go to **Variables** tab
4. Copy the connection details

### 4. Deploy the server

1. Click **Add Service** → **GitHub Repo** → select `team_task_manager`
2. Set the root directory to `server`
3. Go to **Variables** and add:

```
DB_HOST=your_railway_mysql_host
DB_PORT=your_railway_mysql_port
DB_NAME=railway
DB_USER=root
DB_PASSWORD=your_railway_mysql_password
JWT_SECRET=some_random_secret_key
NODE_ENV=production
PORT=5000
```

4. Railway will auto-deploy on every push to `main`

---

## User Roles

**Admin**
- Create, update, delete projects and tasks
- Add and remove project members
- Assign tasks to team members
- View everything

**Member**
- View projects they're added to
- View and update status of their tasks
- See personal dashboard stats

---

## License

MIT
