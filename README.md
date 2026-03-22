# 🎓 LearnHub — Multi-Tenant Learning Management System

A full-stack, production-grade Learning Management System built with **Spring Boot**, **React**, and **MySQL**. Supports multiple isolated tenant organizations, role-based access control, complete course management, assignments, grading, and analytics dashboards.

---

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Database Setup](#database-setup)
- [Running the Application](#running-the-application)
- [Default Accounts](#default-accounts)
- [API Reference](#api-reference)
- [Deployment](#deployment)
- [Role Permissions](#role-permissions)
- [Troubleshooting](#troubleshooting)

---

## ✨ Features

| Feature | Description |
|---|---|
| Multi-Tenancy | Fully isolated data per organization |
| Super Admin | Create and manage tenant organizations |
| Tenant Branding | Custom logo, primary and secondary colors per org |
| Role-Based Access | SUPER_ADMIN, ADMIN, INSTRUCTOR, STUDENT |
| Course Builder | Modules → Lessons (Video / Text / Quiz / Assignment) |
| Enrollments | Enroll, track progress per lesson |
| Assignments | Create, submit, and grade with feedback |
| Analytics Dashboard | Per-tenant charts and statistics |
| Search and Filter | Pagination, search, and filtering on all list pages |
| JWT Authentication | Secure access tokens and refresh tokens |
| Swagger UI | Interactive API documentation |

---

## 🛠 Tech Stack

### Backend
- Java 17
- Spring Boot 3.2
- Spring Security with JWT
- Spring Data JPA (Hibernate)
- MySQL 8
- Maven
- Lombok
- Springdoc OpenAPI (Swagger)

### Frontend
- React 18
- Vite
- React Router v6
- Axios
- Recharts
- Lucide React Icons
- React Hot Toast

---

## 📁 Project Structure

```
lms-platform/
├── backend/
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/lms/
│       │   ├── config/
│       │   ├── controller/
│       │   ├── dto/
│       │   ├── entity/
│       │   ├── enums/
│       │   ├── exception/
│       │   ├── repository/
│       │   ├── security/
│       │   └── service/
│       └── resources/
│           └── application.yml
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── context/
│       ├── hooks/
│       ├── services/
│       ├── components/
│       └── pages/
│           ├── super-admin/
│           ├── admin/
│           ├── instructor/
│           └── student/
└── docs/
    ├── schema.sql
    └── seed-data.sql
```

---

## ✅ Prerequisites

| Tool | Version | Download |
|---|---|---|
| Java JDK | 17+ | https://adoptium.net |
| Maven | 3.8+ | https://maven.apache.org |
| Node.js | 18+ | https://nodejs.org |
| MySQL | 8.0+ | https://dev.mysql.com/downloads |

---

## 🗄 Database Setup

### Step 1 — Open MySQL
```powershell
mysql -u root -p
```

### Step 2 — Create and populate database
```sql
CREATE DATABASE IF NOT EXISTS lms_platform;
USE lms_platform;
SOURCE C:/path/to/lms-platform/docs/schema.sql;
```

### Step 3 — Insert demo users
```sql
UPDATE users 
SET password_hash = '$2a$10$xmbwGUGxfyHx5smydYPuH.gFy1m66qJeycA8WcATAOUOIXsbEFI2y'
WHERE email IN ('superadmin@lms.com', 'admin@acme.com');

INSERT IGNORE INTO users (tenant_id, email, password_hash, first_name, last_name, role, is_active, email_verified)
VALUES 
  (1, 'inst@acme.com',    '$2a$10$xmbwGUGxfyHx5smydYPuH.gFy1m66qJeycA8WcATAOUOIXsbEFI2y', 'Sarah', 'Lee',  'INSTRUCTOR', 1, 1),
  (1, 'student@acme.com', '$2a$10$xmbwGUGxfyHx5smydYPuH.gFy1m66qJeycA8WcATAOUOIXsbEFI2y', 'Alex',  'Kim',  'STUDENT',    1, 1);
```

> **Note:** If login gives 401, visit `http://localhost:8080/api/auth/hash?p=password123` after starting the backend, copy the hash, and update it in MySQL.

---

## ⚙️ Backend Configuration

Open `backend/src/main/resources/application.yml`:

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/lms_platform?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
    username: root
    password: YOUR_MYSQL_PASSWORD    # Change this
```

---

## 🚀 Running the Application

### Terminal 1 — Backend
```powershell
cd lms-platform/backend
mvn clean spring-boot:run
```
Wait for: `Started LmsApplication on port 8080`

### Terminal 2 — Frontend
```powershell
cd lms-platform/frontend
npm install
npm run dev
```
Wait for: `VITE ready on http://localhost:3000`

### Open browser
```
http://localhost:3000
```

---

## 👤 Default Accounts

| Role | Email | Password | Tenant ID |
|---|---|---|---|
| Super Admin | superadmin@lms.com | password123 | (leave blank) |
| Admin | admin@acme.com | password123 | 1 |
| Instructor | inst@acme.com | password123 | 1 |
| Student | student@acme.com | password123 | 1 |

---

## 📡 API Reference

Base URL: `http://localhost:8080/api`

Swagger UI: `http://localhost:8080/api/swagger-ui.html`

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/login` | Login and get JWT token |
| POST | `/auth/register` | Register new user |

### Super Admin

| Method | Endpoint | Description |
|---|---|---|
| GET | `/super-admin/tenants` | List all tenants |
| POST | `/super-admin/tenants` | Create tenant |
| PUT | `/super-admin/tenants/{id}` | Update tenant |
| DELETE | `/super-admin/tenants/{id}` | Delete tenant |
| GET | `/super-admin/tenants/{id}/analytics` | Get analytics |

### Users

| Method | Endpoint | Description |
|---|---|---|
| GET | `/users` | List users |
| POST | `/users` | Create user |
| PUT | `/users/{id}` | Update user |
| DELETE | `/users/{id}` | Delete user |

### Courses

| Method | Endpoint | Description |
|---|---|---|
| GET | `/courses` | List courses |
| POST | `/courses` | Create course |
| GET | `/courses/{id}` | Course detail |
| POST | `/courses/{id}/modules` | Add module |
| POST | `/courses/modules/{id}/lessons` | Add lesson |

### Enrollments

| Method | Endpoint | Description |
|---|---|---|
| POST | `/enrollments/{courseId}` | Enroll |
| GET | `/enrollments/my` | My enrollments |
| POST | `/enrollments/lessons/{id}/complete` | Mark lesson complete |

### Assignments

| Method | Endpoint | Description |
|---|---|---|
| POST | `/assignments/lesson/{lessonId}` | Create assignment |
| POST | `/assignments/{id}/submit` | Submit assignment |
| PATCH | `/assignments/submissions/{id}/grade` | Grade submission |

### Analytics

| Method | Endpoint | Description |
|---|---|---|
| GET | `/analytics/dashboard` | Dashboard stats |

---

## 📝 Sample JSON

### Login
```json
POST /api/auth/login
{
  "email": "admin@acme.com",
  "password": "password123",
  "tenantId": 1
}
```

### Create Course
```json
POST /api/courses
{
  "title": "Introduction to React",
  "shortDescription": "Learn React from scratch",
  "difficulty": "BEGINNER",
  "durationHours": 12,
  "isFree": true,
  "status": "DRAFT"
}
```

### Submit Assignment
```json
POST /api/assignments/5/submit
{
  "content": "My answer here...",
  "fileUrl": "https://drive.google.com/file/d/example"
}
```

### Grade Submission
```json
PATCH /api/assignments/submissions/12/grade
{
  "score": 88,
  "feedback": "Great work!"
}
```

---

## 🚢 Deployment — Railway (Recommended)

### Step 1 — Push to GitHub
```bash
git init
git add .
git commit -m "first commit"
git remote add origin https://github.com/YOUR_USERNAME/lms-platform.git
git push -u origin main
```

### Step 2 — Setup on Railway
1. Go to **railway.app** and sign up with GitHub
2. Click **New Project** → **Deploy MySQL**
3. Run `docs/schema.sql` in the Query tab
4. Add new service → connect GitHub repo → set root to `backend`
5. Add new service → connect GitHub repo → set root to `frontend`

### Step 3 — Backend environment variables
```
SPRING_DATASOURCE_URL=jdbc:mysql://HOST:PORT/railway?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
SPRING_DATASOURCE_USERNAME=root
SPRING_DATASOURCE_PASSWORD=your_db_password
APP_JWT_SECRET=404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970
APP_CORS_ALLOWED_ORIGINS=https://your-frontend.railway.app
SERVER_PORT=8080
```

### Step 4 — Frontend environment variables
```
VITE_API_URL=https://your-backend.railway.app/api
```

### Step 5 — Update api.js
```javascript
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
})
```

---

## 🔐 Role Permission Matrix

| Action | SUPER_ADMIN | ADMIN | INSTRUCTOR | STUDENT |
|---|:---:|:---:|:---:|:---:|
| Manage Tenants | ✅ | ❌ | ❌ | ❌ |
| Manage Users | ✅ | ✅ | ❌ | ❌ |
| Create Courses | ❌ | ✅ | ✅ | ❌ |
| Create Modules and Lessons | ❌ | ✅ | ✅ | ❌ |
| Grade Submissions | ❌ | ✅ | ✅ | ❌ |
| Enroll in Courses | ❌ | ❌ | ❌ | ✅ |
| Submit Assignments | ❌ | ❌ | ❌ | ✅ |
| View Dashboard | ✅ | ✅ | ✅ | ❌ |

---

## 🔧 Troubleshooting

**Backend won't start — Access denied**
Update password in `application.yml`

**Login returns 401**
```
1. Start backend
2. Visit http://localhost:8080/api/auth/hash?p=password123
3. Copy the hash
4. Run: UPDATE users SET password_hash = 'HASH' WHERE email IN ('superadmin@lms.com', 'admin@acme.com');
```

**npm not recognized in PowerShell**
```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

**Frontend blank page**
Make sure backend is running on port 8080 first.

**Port already in use**
Change port in `application.yml`: `server: port: 9090`
Update proxy in `vite.config.js`: `target: 'http://localhost:9090'`

---

## 📦 Production Build

```bash
# Backend
cd backend
mvn clean package -DskipTests
java -jar target/lms-backend-1.0.0.jar

# Frontend
cd frontend
npm run build
npx serve dist
```

---

## 🗃 Database Tables

| Table | Description |
|---|---|
| tenants | Organizations |
| users | All users |
| categories | Course categories |
| courses | Course catalog |
| modules | Course sections |
| lessons | Individual lessons |
| assignments | Lesson assignments |
| enrollments | Student enrollments |
| lesson_progress | Completion tracking |
| submissions | Assignment submissions |
| course_ratings | Star ratings |
| announcements | Platform announcements |
| refresh_tokens | JWT tokens |

---

*Built with Spring Boot, React, and MySQL*
