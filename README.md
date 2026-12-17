# Attendance Management System

A web-based **Attendance Management System** developed using React, Vite, Node.js, Express.js, and MySQL. This project helps manage student information and attendance records through separate Admin and Student dashboards.

## 🚀 Project Overview

The Attendance Management System is designed to make attendance management easier, faster, and more organized.

It provides separate login access for Admin and Students. Admins can manage student details and attendance records, while students can view their profiles and attendance information.

## ✨ Features

### Admin Features
- Secure Admin Login
- Admin Dashboard
- View Registered Students
- View Total Student Count
- Update Student Details
- Delete Student Details
- Manage Student Attendance
- View Attendance Reports

### Student Features
- Student Registration
- Student Login
- Student Dashboard
- View Student Profile
- View Course Details
- View Attendance Records
- Check Attendance Status

## 🛠️ Technologies Used

**Frontend**
- React.js
- Vite
- HTML
- CSS
- JavaScript

**Backend**
- Node.js
- Express.js

**Database**
- MySQL

**Tools**
- Visual Studio Code
- Git
- GitHub
- npm

## 📁 Project Structure

```text
Attendance/
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── AdminDashboard.jsx
│   │   ├── StudentDashboard.jsx
│   │   ├── StudentProfile.jsx
│   │   ├── Students.jsx
│   │   └── Report.jsx
│   │
│   ├── public/
│   ├── package.json
│   └── index.html
│
└── backend/
    ├── config/
    │   └── db.js
    ├── server.js
    ├── package.json
    └── .env
```

*Note: Adjust the folder and file names according to your actual project structure.*

## ⚙️ Installation and Setup

Follow these steps to run the project on your computer.

### Step 1: Download the Project

Clone the GitHub repository:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Open the project folder in Visual Studio Code.

### Step 2: Setup Frontend

Open the terminal and navigate to the frontend folder:

```bash
cd frontend
```

Install the required dependencies:

```bash
npm install
```

Start the React development server:

```bash
npm run dev
```

Open the URL displayed in your terminal (usually):

```text
http://localhost:5173
```

### Step 3: Setup Backend

Open another terminal in VS Code.

Navigate to the backend folder:

```bash
cd backend
```

Install backend dependencies:

```bash
npm install
```

Start the backend server:

```bash
node server.js
```

Make sure the backend server is running successfully.

*If your backend uses a different entry file or npm script, use the corresponding command.*

### Step 4: Setup MySQL Database

1. Open MySQL.
2. Create a database named `attendance_db`.
3. Create the required tables (`users` and `attendance`).
4. Configure your database connection in the backend `.env` file or database configuration file.
5. Make sure MySQL is running.

### Step 5: Run the Project

Keep both frontend and backend terminals running.

Open your browser and visit:

```text
http://localhost:5173
```

Your Attendance Management System is now ready to use!

## 🔐 User Roles

| Admin | Student |
|---|---|
| Manage Students | Register Account |
| Update Student Details | Login |
| Delete Student Details | View Profile |
| Manage Attendance | View Attendance |
| View Reports | Check Attendance Status |

## 🎯 Project Objective

The main objective of this project is to develop a user-friendly attendance management system that reduces manual work, maintains student records, and makes attendance tracking simple and efficient.

## 👩‍💻 Developer

**Roshani Pal**

BSc Information Technology

Anandibai Damodar Kale Degree College

---

⭐ If you find this project useful, don't forget to star the repository!

