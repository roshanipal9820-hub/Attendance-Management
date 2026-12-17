
import React, { useState, useEffect } from "react";
import "./App.css";

import Report from "./Report";
import StudentDashboard from "./StudentDashboard";
import StudentProfile from "./StudentProfile";
import AdminDashboard from "./AdminDashboard";
import Students from "./Students";

function App() {
    const [role, setRole] = useState("Admin");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loggedIn, setLoggedIn] = useState(false);
    const [showLoginPage, setShowLoginPage] = useState(false);
    const [user, setUser] = useState(null);

    const [showReport, setShowReport] = useState(false);
    const [showStudentProfile, setShowStudentProfile] = useState(false);
    const [showStudents, setShowStudents] = useState(false);

    // Registration states
    const [isRegister, setIsRegister] = useState(false);
    const [studentName, setStudentName] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [course, setCourse] = useState("");

    // Student and attendance states
    const [students, setStudents] = useState([]);
    const [attendance, setAttendance] = useState({});
    const [attendanceRecords, setAttendanceRecords] = useState([]);
    const [allAttendance, setAllAttendance] = useState([]);

    // =========================
    // LOGIN API
    // =========================
    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch("http://localhost:5000/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                // Send the login option selected by the user as well.
                body: JSON.stringify({
                    email,
                    password,
                    role: role.toLowerCase()
                })
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message || "Login failed");
                return;
            }

            // Do not allow an admin account to enter through Student Login,
            // or a student account to enter through Admin Login.
            if (!data.user || data.user.role !== role.toLowerCase()) {
                alert("Invalid login! Please select the correct login option.");
                return;
            }

            setUser(data.user);
            setRole(data.user.role === "admin" ? "Admin" : "Student");
            setLoggedIn(true);

            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));

            alert("Login Successful!");

        } catch (error) {
            console.log(error);
            alert("Backend connection failed!");
        }
    };

    // =========================
    // STUDENT REGISTRATION API
    // =========================
    const handleRegister = async (e) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            alert("Passwords do not match!");
            return;
        }

        try {
            const response = await fetch("http://localhost:5000/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: studentName,
                    email,
                    password,
                    course
                })
            });

            const data = await response.json();

            if (response.ok) {
                alert("Student Registration Successful!");

                setIsRegister(false);
                setStudentName("");
                setEmail("");
                setPassword("");
                setConfirmPassword("");
                setCourse("");
                setRole("Student");

            } else {
                alert(data.message || "Registration failed");
            }

        } catch (error) {
            console.log(error);
            alert("Backend connection failed!");
        }
    };

    // =========================
    // GET STUDENTS FROM MYSQL
    // =========================
    const getStudents = async () => {
        try {
            const response = await fetch("http://localhost:5000/users");

            if (!response.ok) {
                throw new Error("Unable to fetch students");
            }

            const data = await response.json();

            const studentList = data.filter(
                item => item.role === "student"
            );

            setStudents(studentList);

            setAttendance(prev => {
                const updated = { ...prev };

                studentList.forEach(student => {
                    if (!updated[student.id]) {
                        updated[student.id] = "Absent";
                    }
                });

                return updated;
            });

        } catch (error) {
            console.log(error);
            alert("Unable to load student records!");
        }
    };

    // =========================
    // GET ALL ATTENDANCE
    // =========================
    const getAllAttendance = async () => {
        try {
            const response = await fetch("http://localhost:5000/attendance");

            if (!response.ok) {
                throw new Error("Failed to load report");
            }

            const data = await response.json();

            setAllAttendance(data);

            const date = new Date();

            const today = [
                date.getFullYear(),
                String(date.getMonth() + 1).padStart(2, "0"),
                String(date.getDate()).padStart(2, "0")
            ].join("-");

            const todayStatuses = {};

            data.forEach(record => {
                const recordDate = String(
                    record.attendance_date
                ).split("T")[0];

                if (recordDate === today && record.student_id) {
                    todayStatuses[record.student_id] = record.status;
                }
            });

            setAttendance(prev => ({
                ...prev,
                ...todayStatuses
            }));

        } catch (error) {
            console.log(error);
            alert("Unable to load attendance report!");
        }
    };

    // =========================
    // MARK ATTENDANCE
    // =========================
    const markAttendance = async (id, status) => {
        const date = new Date();

        const today = [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, "0"),
            String(date.getDate()).padStart(2, "0")
        ].join("-");

        try {
            const response = await fetch("http://localhost:5000/attendance", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    student_id: id,
                    attendance_date: today,
                    status
                })
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message || "Attendance not saved");
                return;
            }

            setAttendance(prev => ({
                ...prev,
                [id]: status
            }));

            await getAllAttendance();

            alert(data.message || "Attendance saved successfully!");

        } catch (error) {
            console.log(error);
            alert("Attendance not saved! Check the backend server.");
        }
    };

    // =========================
    // DELETE STUDENT
    // =========================
    const deleteStudent = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this student?"
        );

        if (!confirmDelete) {
            return;
        }

        try {
            const response = await fetch(
                `http://localhost:5000/users/${id}`,
                {
                    method: "DELETE"
                }
            );

            const data = await response.json();

            if (!response.ok) {
                alert(data.message || "Unable to delete student");
                return;
            }

            alert("Student deleted successfully!");

            setStudents(prev =>
                prev.filter(student => student.id !== id)
            );

            setAttendance(prev => {
                const updated = { ...prev };
                delete updated[id];
                return updated;
            });

            await getStudents();
            await getAllAttendance();

        } catch (error) {
            console.log(error);
            alert("Unable to delete student. Check backend.");
        }
    };

    // =========================
    // UPDATE STUDENT
    // =========================
    const updateStudent = async (id, name, course) => {
        try {
            const response = await fetch(
                `http://localhost:5000/users/${id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ name, course })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                alert(data.message || "Unable to update student");
                return false;
            }

            await getStudents();
            return true;

        } catch (error) {
            console.log(error);
            alert("Unable to update student. Check backend.");
            return false;
        }
    };

    // =========================
    // LOAD ADMIN DATA
    // =========================
    useEffect(() => {
        if (loggedIn && role === "Admin") {
            getStudents();
            getAllAttendance();
        }
    }, [loggedIn, role]);

    // =========================
    // LOAD STUDENT ATTENDANCE
    // =========================
    useEffect(() => {
        if (loggedIn && role === "Student" && user?.id) {
            fetch(`http://localhost:5000/attendance/${user.id}`)
                .then(response => {
                    if (!response.ok) {
                        throw new Error("Unable to load attendance");
                    }

                    return response.json();
                })
                .then(data => {
                    setAttendanceRecords(data);
                })
                .catch(error => {
                    console.log(error);
                    alert("Unable to load attendance records!");
                });

        } else {
            setAttendanceRecords([]);
        }
    }, [loggedIn, role, user]);

    // =========================
    // LOGOUT
    // =========================
    const handleLogout = () => {
        setLoggedIn(false);
        setUser(null);
        setEmail("");
        setPassword("");

        setStudents([]);
        setAttendance({});
        setAttendanceRecords([]);
        setAllAttendance([]);

        setShowReport(false);
        setShowStudentProfile(false);
        setShowStudents(false);
        setIsRegister(false);

        localStorage.removeItem("token");
        localStorage.removeItem("user");
    };

    // =========================
    // PUBLIC HOME / LANDING PAGE
    // =========================
    if (!loggedIn && !showLoginPage) {
        const featureCardStyle = {
            background: "#ffffff",
            padding: "26px",
            borderRadius: "16px",
            boxShadow: "0 8px 24px rgba(15, 23, 42, 0.08)",
            textAlign: "left",
            border: "1px solid #e8edf5"
        };

        return (
            <div style={{ minHeight: "100vh", background: "#f5f8ff", color: "#172554", fontFamily: "Arial, sans-serif" }}>
                <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "20px", padding: "18px 7%", background: "#ffffff", boxShadow: "0 2px 12px rgba(15,23,42,0.07)", position: "sticky", top: 0, zIndex: 10 }}>
                    <div style={{ fontSize: "22px", fontWeight: "bold", whiteSpace: "nowrap" }}>📚 Attendance System</div>
                    <nav style={{ display: "flex", alignItems: "center", gap: "22px", flexWrap: "wrap", justifyContent: "flex-end" }}>
                        <a href="#home" style={{ color: "#334155", textDecoration: "none" }}>Home</a>
                        <a href="#about" style={{ color: "#334155", textDecoration: "none" }}>About</a>
                        <a href="#features" style={{ color: "#334155", textDecoration: "none" }}>Features</a>
                        <a href="#contact" style={{ color: "#334155", textDecoration: "none" }}>Contact</a>
                        <button onClick={() => setShowLoginPage(true)} style={{ background: "#2563eb", color: "white", border: "none", borderRadius: "9px", padding: "11px 23px", fontWeight: "bold", cursor: "pointer" }}>Login</button>
                    </nav>
                </header>

                <main>
                    <section id="home" style={{ padding: "85px 7%", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "45px", flexWrap: "wrap", background: "linear-gradient(120deg, #eaf1ff, #f8fbff)" }}>
                        <div style={{ flex: "1 1 360px", maxWidth: "650px" }}>
                            <p style={{ color: "#2563eb", fontWeight: "bold", letterSpacing: "2px" }}>SMART • SIMPLE • ORGANIZED</p>
                            <h1 style={{ fontSize: "clamp(36px, 5vw, 58px)", lineHeight: 1.12, margin: "12px 0 20px" }}>Attendance Management Made Easy</h1>
                            <p style={{ color: "#475569", fontSize: "18px", lineHeight: 1.7 }}>A simple platform to manage student records, track daily attendance and view attendance reports in one place.</p>
                            <button onClick={() => setShowLoginPage(true)} style={{ marginTop: "18px", background: "#2563eb", color: "white", border: "none", borderRadius: "9px", padding: "14px 28px", fontSize: "16px", fontWeight: "bold", cursor: "pointer" }}>Login to Continue →</button>
                        </div>
                        <div style={{ flex: "1 1 280px", maxWidth: "430px", background: "white", borderRadius: "22px", padding: "32px", boxShadow: "0 18px 45px rgba(37,99,235,0.14)" }}>
                            <div style={{ fontSize: "52px", textAlign: "center" }}>📊</div>
                            <h2 style={{ textAlign: "center", marginBottom: "10px" }}>Attendance Overview</h2>
                            <p style={{ textAlign: "center", color: "#64748b", lineHeight: 1.6 }}>Keep student information and attendance history organized with a dedicated dashboard.</p>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginTop: "22px" }}>
                                <div style={{ background: "#eff6ff", padding: "16px", borderRadius: "12px", textAlign: "center" }}><strong style={{ color: "#2563eb" }}>Admin</strong><div style={{ color: "#64748b", fontSize: "13px", marginTop: "5px" }}>Manage records</div></div>
                                <div style={{ background: "#ecfdf5", padding: "16px", borderRadius: "12px", textAlign: "center" }}><strong style={{ color: "#059669" }}>Student</strong><div style={{ color: "#64748b", fontSize: "13px", marginTop: "5px" }}>View attendance</div></div>
                            </div>
                        </div>
                    </section>

                    <section id="about" style={{ padding: "65px 7%", textAlign: "center" }}>
                        <h2 style={{ fontSize: "32px", marginBottom: "14px" }}>About Our Website</h2>
                        <p style={{ maxWidth: "800px", margin: "0 auto", color: "#475569", lineHeight: 1.8, fontSize: "17px" }}>The Attendance Management System helps an institute maintain student details and attendance digitally. Admins can manage student records and attendance, while students can securely view their own profile and attendance history.</p>
                    </section>

                    <section id="features" style={{ padding: "65px 7%", background: "#edf3ff", textAlign: "center" }}>
                        <h2 style={{ fontSize: "32px", marginBottom: "12px" }}>Our Features</h2>
                        <p style={{ color: "#64748b", marginBottom: "32px" }}>Everything you need to manage attendance in one place.</p>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "20px" }}>
                            <div style={featureCardStyle}><div style={{ fontSize: "32px" }}>👨‍🎓</div><h3>Student Management</h3><p style={{ color: "#64748b", lineHeight: 1.6 }}>View registered students and manage their details.</p></div>
                            <div style={featureCardStyle}><div style={{ fontSize: "32px" }}>🗓️</div><h3>Daily Attendance</h3><p style={{ color: "#64748b", lineHeight: 1.6 }}>Mark and maintain daily Present or Absent records.</p></div>
                            <div style={featureCardStyle}><div style={{ fontSize: "32px" }}>📈</div><h3>Attendance Reports</h3><p style={{ color: "#64748b", lineHeight: 1.6 }}>Review attendance records and student attendance details.</p></div>
                            <div style={featureCardStyle}><div style={{ fontSize: "32px" }}>👤</div><h3>Student Profile</h3><p style={{ color: "#64748b", lineHeight: 1.6 }}>Students can view their profile and course information.</p></div>
                            <div style={featureCardStyle}><div style={{ fontSize: "32px" }}>🔐</div><h3>Separate Login</h3><p style={{ color: "#64748b", lineHeight: 1.6 }}>Dedicated Admin and Student login options.</p></div>
                            <div style={featureCardStyle}><div style={{ fontSize: "32px" }}>📋</div><h3>Attendance History</h3><p style={{ color: "#64748b", lineHeight: 1.6 }}>Students can check their recorded attendance history.</p></div>
                        </div>
                    </section>

                    <section id="contact" style={{ padding: "55px 7%", textAlign: "center" }}>
                        <h2 style={{ fontSize: "30px" }}>Get Started</h2>
                        <p style={{ color: "#64748b", marginBottom: "22px" }}>Login to access your Attendance Management System dashboard.</p>
                        <button onClick={() => setShowLoginPage(true)} style={{ background: "#2563eb", color: "white", border: "none", borderRadius: "9px", padding: "13px 28px", fontWeight: "bold", cursor: "pointer" }}>Open Login Page</button>
                    </section>
                </main>
                <footer style={{ background: "#172554", color: "white", textAlign: "center", padding: "20px" }}>© {new Date().getFullYear()} Attendance Management System. All rights reserved.</footer>
            </div>
        );
    }

    // =========================
    // LOGIN AND REGISTRATION PAGE
    // =========================
    if (!loggedIn) {
        return (
            <div className="main-container">
                <div className="login-card">
   <button
    className="back-home-btn"
    onClick={() => setShowLoginPage(false)}
>
    ← Back to Home
</button>

                    <div className="logo">📚</div>

                    <h1>Attendance System</h1>

                    <p className="subtitle">
                        Welcome! Please login.
                    </p>

                    {!isRegister && (
                        <div className="role-buttons">
                            <button
                                className={role === "Admin" ? "active" : ""}
                                onClick={() => setRole("Admin")}
                            >
                                Admin
                            </button>

                            <button
                                className={role === "Student" ? "active" : ""}
                                onClick={() => setRole("Student")}
                            >
                                Student
                            </button>
                        </div>
                    )}

                    {isRegister ? (
                        <>
                            <h2>Student Registration</h2>

                            <form onSubmit={handleRegister}>
                                <input
                                    type="text"
                                    placeholder="Student Name"
                                    value={studentName}
                                    onChange={e => setStudentName(e.target.value)}
                                    required
                                />

                                <input
                                    type="email"
                                    placeholder="Email Address"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    required
                                />

                                <input
                                    type="password"
                                    placeholder="Create Password"
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    required
                                    minLength="6"
                                />

                                <input
                                    type="password"
                                    placeholder="Confirm Password"
                                    value={confirmPassword}
                                    onChange={e => setConfirmPassword(e.target.value)}
                                    required
                                />

                                <input
                                    type="text"
                                    placeholder="Enter Your Course (e.g. BSc IT)"
                                    value={course}
                                    onChange={e => setCourse(e.target.value)}
                                    required
                                />

                                <button type="submit">
                                    Register
                                </button>
                            </form>

                            <p>
                                Already registered?

                                <button
                                    type="button"
                                    onClick={() => setIsRegister(false)}
                                >
                                    Login Here
                                </button>
                            </p>
                        </>

                    ) : (
                        <>
                            <form onSubmit={handleLogin}>
                                <input
                                    type="email"
                                    placeholder="Enter Email"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    required
                                />

                                <input
                                    type="password"
                                    placeholder="Enter Password"
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    required
                                />

                                <button type="submit">
                                    Login
                                </button>
                            </form>

                            {role === "Student" && (
                                <p>
                                    New Student?

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsRegister(true);
                                            setEmail("");
                                            setPassword("");
                                        }}
                                    >
                                        Register Here
                                    </button>
                                </p>
                            )}
                        </>
                    )}

                </div>
            </div>
        );
    }

    // =========================
    // ADMIN REPORT PAGE
    // =========================
    if (role === "Admin" && showReport) {
        return (
            <Report
                onBack={() => setShowReport(false)}
            />
        );
    }

    // =========================
    // ADMIN STUDENTS PAGE
    // =========================
    if (role === "Admin" && showStudents) {
        return (
            <Students
                students={students}
                onBack={() => setShowStudents(false)}
                onDeleteStudent={deleteStudent}
                onUpdateStudent={updateStudent}
            />
        );
    }

    // =========================
    // STUDENT PROFILE AND DASHBOARD
    // =========================
    if (role === "Student") {
        if (showStudentProfile) {
            return (
                <StudentProfile
                    user={user}
                    onBack={() => setShowStudentProfile(false)}
                />
            );
        }

        return (
            <StudentDashboard
                user={user}
                attendanceRecords={attendanceRecords}
                onLogout={handleLogout}
                onViewProfile={() => setShowStudentProfile(true)}
            />
        );
    }

// ADMIN DASHBOARD
return (
    <AdminDashboard
        students={students}
        attendance={attendance}
        onDeleteStudent={deleteStudent}
        onMarkAttendance={markAttendance}
        onLogout={handleLogout}
        onViewReport={() => {
            setShowReport(true);
            setShowStudents(false);
        }}
        onViewStudents={async () => {
            setShowReport(false);
            await getStudents();
            setShowStudents(true);
        }}
    />
);

}

export default App;
