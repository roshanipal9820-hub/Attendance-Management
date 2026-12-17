
import React from "react";

function StudentProfile({ user, onBack }) {
    return (
        <div className="profile-page">
            <style>{`
                .profile-page {
                    min-height: 100vh;
                    background: #f4f6fb;
                    padding: 35px;
                    font-family: Arial, sans-serif;
                    color: #25304a;
                }
                .profile-header {
                    background: #252d4b;
                    color: white;
                    padding: 22px;
                    border-radius: 12px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 12px;
                    flex-wrap: wrap;
                }
                .profile-header button {
                    background: #e74c3c;
                    color: white;
                    border: none;
                    padding: 11px 18px;
                    border-radius: 7px;
                    cursor: pointer;
                }
                .profile-card {
                    max-width: 650px;
                    margin: 40px auto;
                    background: white;
                    padding: 30px;
                    border-radius: 12px;
                    box-shadow: 0 3px 15px rgba(0,0,0,.08);
                }
                .profile-avatar {
                    width: 90px;
                    height: 90px;
                    border-radius: 50%;
                    background: #e1e8ff;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 42px;
                    margin: 0 auto 20px;
                }
                .profile-card h2 {
                    text-align: center;
                    margin-bottom: 25px;
                }
                .profile-detail {
                    padding: 15px;
                    border-bottom: 1px solid #e5e7eb;
                    display: flex;
                    justify-content: space-between;
                    gap: 15px;
                }
                .profile-detail strong {
                    color: #596579;
                }
                @media(max-width: 600px) {
                    .profile-page { padding: 15px; }
                    .profile-detail {
                        flex-direction: column;
                        gap: 5px;
                    }
                }
            `}</style>

            <header className="profile-header">
                <h2>👤 Student Profile</h2>
                <button onClick={onBack}>Back to Dashboard</button>
            </header>

            <div className="profile-card">
                <div className="profile-avatar">👨‍🎓</div>

                <h2>{user?.name || "Student"}</h2>

                <div className="profile-detail">
                    <strong>Student ID</strong>
                    <span>{user?.id || "-"}</span>
                </div>

                <div className="profile-detail">
                    <strong>Full Name</strong>
                    <span>{user?.name || "-"}</span>
                </div>

                <div className="profile-detail">
                    <strong>Email Address</strong>
                    <span>{user?.email || "-"}</span>
                </div>

                <div className="profile-detail">
                    <strong>Role</strong>
                    <span>Student</span>
                </div>

                <div className="profile-detail">
                    <strong>Course</strong>
                    <span>{user?.course || "Not added yet"}</span>
                </div>
            </div>
        </div>
    );
}

export default StudentProfile;
