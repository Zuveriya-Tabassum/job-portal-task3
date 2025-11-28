# 📘 Online Job Recruitment & Application Portal

A full-stack recruitment platform built with **React (frontend)** and **Node.js + Express + MySQL (backend)**.
The portal supports **Applicant**, **Employer**, and **Admin** roles with authentication, dashboards, job posting, job applications, and resume uploads.

---

## 🚀 Tech Stack

### **Frontend**

* React
* React Router
* Axios
* LocalStorage Auth
* Custom Theme (Aqua + Teal + Deep Blue)

### **Backend**

* Node.js
* Express.js
* Sequelize ORM
* MySQL
* JWT Auth
* Bcrypt
* Multer (Resume Uploads)

---

## 📦 Project Structure

```
project/
│
├── backend/
│   ├── config/db.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Profile.js
│   │   ├── Job.js
│   │   └── Application.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── profileRoutes.js
│   │   ├── jobRoutes.js
│   │   ├── applicationRoutes.js
│   │   └── adminRoutes.js
│   ├── middleware/auth.js
│   ├── uploads/
│   ├── server.js
│   └── package.json
│
└── frontend/
    ├── src/api.js
    ├── src/pages/
    ├── src/components/
    ├── public/
    └── package.json
```

---

## ⚙️ Backend Setup

### 1️⃣ Install packages

```bash
cd backend
npm install
```

### 2️⃣ Configure .env

Create `.env`:

```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASS=yourpassword
DB_NAME=jobportal
JWT_SECRET=yourSecretKey
```

### 3️⃣ Start backend

```bash
nodemon server.js
```

Backend runs on:
👉 **[http://localhost:5000](http://localhost:5000)**

---

## 🖥️ Frontend Setup

### 1️⃣ Install packages

```bash
cd frontend
npm install
```

### 2️⃣ Start frontend

```bash
npm start
```

Frontend runs on:
👉 **[http://localhost:3000](http://localhost:3000)**

---

## 🗄️ Database Schema (MySQL)

### **Users**

| Field    | Type                                 |
| -------- | ------------------------------------ |
| id       | INT                                  |
| name     | VARCHAR                              |
| email    | VARCHAR                              |
| password | VARCHAR                              |
| role     | ENUM('Applicant','Employer','Admin') |

### **Profile**

| Field      | Type    |
| ---------- | ------- |
| id         | INT     |
| userId     | INT     |
| phone      | VARCHAR |
| skills     | TEXT    |
| experience | TEXT    |
| bio        | TEXT    |
| resumeUrl  | VARCHAR |

### **Job**

| Field       | Type    |
| ----------- | ------- |
| id          | INT     |
| employerId  | INT     |
| title       | VARCHAR |
| description | TEXT    |
| category    | VARCHAR |
| location    | VARCHAR |

### **Application**

| Field       | Type                                                |
| ----------- | --------------------------------------------------- |
| id          | INT                                                 |
| jobId       | INT                                                 |
| applicantId | INT                                                 |
| resumeUrl   | VARCHAR                                             |
| status      | ENUM('Pending', 'Reviewed', 'Accepted', 'Rejected') |

---

## 🔐 JWT Auth Flow

1. User logs in → server returns JWT
2. Token stored in `localStorage`
3. All protected routes send:

```
Authorization: Bearer <token>
```

4. Middleware verifies role and permissions.

---

## 📁 Resume Upload System

* Uses **multer** in backend
* Saves files into:

```
backend/uploads/
```

* Accessible publicly through:

```
http://localhost:5000/uploads/<filename>
```

---

## 🔌 API Endpoints

### **Auth**

```
POST /api/auth/signup
POST /api/auth/login
```

### **Profile**

```
GET  /api/profile
POST /api/profile   (with FormData + resume)
```

### **Jobs**

```
POST /api/jobs             (Employer)
GET  /api/jobs             (All)
GET  /api/jobs/:id
PUT  /api/jobs/:id         (Employer)
DELETE /api/jobs/:id       (Employer)
```

### **Applications**

```
POST /api/applications       (Apply)
GET  /api/applications/me    (Applicant)
GET  /api/applications/job/:id  (Employer)
PATCH /api/applications/:id/status
```

### **Admin**

```
GET    /api/admin/users
PATCH  /api/admin/users/:id/approve
DELETE /api/admin/jobs/:id
```

---

## 👤 Role Capabilities

### Applicant

* Update profile
* Upload resume
* Search and apply for jobs
* Track application status

### Employer

* Create/manage job posts
* View applicants

### Admin

* Manage all users
* Approve accounts
* Delete jobs

---

## 🎨 Theme Colors

```
aqua: #4CB3C1
teal: #2C7C8B
deepBlue: #1B4B5A
darkGray: #333
softGray: #ccc
```

