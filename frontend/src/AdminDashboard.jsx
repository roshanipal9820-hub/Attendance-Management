
import React from "react";

function AdminDashboard({
    students = [],
    attendance = {},
    onMarkAttendance,
    onLogout,
    onViewReport,
    onViewStudents
}) {

    const totalPresent = students.filter(
        (s) => attendance[s.id] === "Present"
    ).length;

    const totalAbsent = students.filter(
        (s) => attendance[s.id] !== "Present"
    ).length;

    return (
        <div className="dashboard">

            <aside className="sidebar">
                <h2>📚 Attendance</h2>
                <p>ADMIN PANEL</p>

                <div className="menu active">
                    🏠 Dashboard
                </div>

                <div
                    className="menu"
                    onClick={onViewStudents}
                    style={{ cursor: "pointer" }}
                >
                    👨‍🎓 Students
                </div>

               
                <div
                    className="menu"
                    onClick={onViewReport}
                    style={{ cursor: "pointer" }}
                >
                    📊 Reports
                </div>

                <button className="logout" onClick={onLogout}>
                    Logout
                </button>
            </aside>

            <main className="content">

                <h1>Admin Dashboard</h1>
                <p>Welcome to Attendance Management System!</p>

                <div className="stats">

                    <div className="stat-card">
                        <h3>Total Students</h3>
                        <h2>{students.length}</h2>
                    </div>

                    <div className="stat-card">
                        <h3>Present</h3>
                        <h2>{totalPresent}</h2>
                    </div>

                    <div className="stat-card">
                        <h3>Absent</h3>
                        <h2>{totalAbsent}</h2>
                    </div>

                </div>

                <div className="student-section">
                    <h2>Student Attendance List</h2>

                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Course</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {students.length > 0 ? (
                                    students.map((student) => (
                                        <tr key={student.id}>
                                            <td>{student.id}</td>
                                            <td>{student.name}</td>
                                            <td>{student.email}</td>
                                            <td>{student.course || "Not added"}</td>
                                            <td>
                                                {attendance[student.id] || "Absent"}
                                            </td>

                                            <td>
                                                <button
                                                    className="present-btn"
                                                    onClick={() =>
                                                        onMarkAttendance(
                                                            student.id,
                                                            "Present"
                                                        )
                                                    }
                                                >
                                                    Present
                                                </button>

                                                <button
                                                    className="absent-btn"
                                                    onClick={() =>
                                                        onMarkAttendance(
                                                            student.id,
                                                            "Absent"
                                                        )
                                                    }
                                                >
                                                    Absent
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="6">
                                            No students found
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

            </main>
        </div>
    );
}

export default AdminDashboard;
