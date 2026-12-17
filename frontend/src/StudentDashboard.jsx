
import React from "react";

function StudentDashboard({
    user,
    attendanceRecords = [],
    onLogout,
    onViewProfile
}) {
    const presentDays = attendanceRecords.filter(
        item => item.status === "Present"
    ).length;

    const absentDays = attendanceRecords.filter(
        item => item.status === "Absent"
    ).length;

    const totalDays = attendanceRecords.length;

    const percentage = totalDays > 0
        ? Math.round((presentDays / totalDays) * 100)
        : 0;

    return (
        <div className="student-dashboard">
            <header className="student-header">
                <h2>📚 Student Dashboard</h2>

                <div style={{
                    marginLeft: "auto",
                    display: "flex",
                    gap: "10px",
                    alignItems: "center"
                }}>
                    <button onClick={onViewProfile}>
                        My Profile
                    </button>

                    <button onClick={onLogout}>
                        Logout
                    </button>
                </div>
            </header>

            <div className="student-welcome">
                <h1>Welcome, {user?.name || "Student"}!</h1>
                <p>Here is your attendance overview.</p>
            </div>

            <div className="student-stats">
                <div className="student-card">
                    <h3>Total Attendance Records</h3>
                    <h1>{totalDays}</h1>
                </div>

                <div className="student-card present">
                    <h3>Present Days</h3>
                    <h1>{presentDays}</h1>
                </div>

                <div className="student-card absent">
                    <h3>Absent Days</h3>
                    <h1>{absentDays}</h1>
                </div>

                <div className="student-card percentage">
                    <h3>Attendance Percentage</h3>
                    <h1>{percentage}%</h1>
                </div>
            </div>

            <div className="history-section">
                <h2>My Attendance History</h2>

                <table>
                    <thead>
                        <tr>
                            <th>Sr. No.</th>
                            <th>Date</th>
                            <th>Status</th>
                        </tr>
                    </thead>

                    <tbody>
                        {attendanceRecords.length === 0 ? (
                            <tr>
                                <td colSpan="3">
                                    No attendance records found.
                                </td>
                            </tr>
                        ) : (
                            attendanceRecords.map((record, index) => (
                                <tr key={index}>
                                    <td>{index + 1}</td>
                                    <td>
                                        {String(record.attendance_date).split("T")[0]}
                                    </td>
                                    <td>{record.status}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default StudentDashboard;
