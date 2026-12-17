import React, { useEffect, useState } from "react";

function Report({ onBack }) {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadReport = async () => {
            try {
                const response = await fetch("http://localhost:5000/attendance");
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Unable to load report");
                }

                setRecords(data);
            } catch (err) {
                console.log(err);
                setError("Report could not be loaded. Please check that the backend is running.");
            } finally {
                setLoading(false);
            }
        };

        loadReport();
    }, []);

    const presentCount = records.filter(record => record.status === "Present").length;
    const absentCount = records.filter(record => record.status === "Absent").length;

    const formatDate = (value) => {
        if (!value) return "-";
        return String(value).split("T")[0].split(" ")[0];
    };

    return (
        <div className="report-page">
            <style>{`
                .report-page {
                    min-height: 100vh;
                    padding: 30px;
                    background: #f4f6fb;
                    color: #202938;
                    font-family: Arial, sans-serif;
                }
                .report-topbar {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 12px;
                    flex-wrap: wrap;
                    margin-bottom: 25px;
                }
                .report-topbar h1 {
                    margin: 0;
                    font-size: 28px;
                }
                .report-actions {
                    display: flex;
                    gap: 10px;
                }
                .report-actions button {
                    border: 0;
                    border-radius: 7px;
                    padding: 10px 16px;
                    cursor: pointer;
                    font-weight: 600;
                }
                .report-back {
                    background: #e1e7f0;
                    color: #243047;
                }
                .report-print {
                    background: #2563eb;
                    color: white;
                }
                .report-summary {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
                    gap: 16px;
                    margin-bottom: 25px;
                }
                .report-summary-card {
                    background: white;
                    padding: 20px;
                    border-radius: 10px;
                    box-shadow: 0 2px 10px rgba(0,0,0,.06);
                }
                .report-summary-card p {
                    margin: 0 0 10px;
                    color: #667085;
                }
                .report-summary-card h2 {
                    margin: 0;
                    font-size: 28px;
                }
                .report-table-box {
                    background: white;
                    padding: 22px;
                    border-radius: 10px;
                    box-shadow: 0 2px 10px rgba(0,0,0,.06);
                    overflow-x: auto;
                }
                .report-table-box h2 {
                    margin-top: 0;
                    margin-bottom: 18px;
                }
                .report-table {
                    width: 100%;
                    border-collapse: collapse;
                    min-width: 600px;
                }
                .report-table th, .report-table td {
                    padding: 13px;
                    border-bottom: 1px solid #e7eaf0;
                    text-align: left;
                }
                .report-table th {
                    background: #f1f5f9;
                }
                .report-status-present {
                    color: #15803d;
                    font-weight: 700;
                }
                .report-status-absent {
                    color: #dc2626;
                    font-weight: 700;
                }
                .report-message {
                    padding: 20px;
                    background: white;
                    border-radius: 8px;
                }
                @media print {
                    .report-actions { display: none; }
                    .report-page { background: white; padding: 0; }
                    .report-summary-card, .report-table-box { box-shadow: none; }
                }
            `}</style>

            <div className="report-topbar">
                <div>
                    <h1>Attendance Report</h1>
                    <p>Complete attendance records of registered students</p>
                </div>
                <div className="report-actions">
                    <button className="report-back" onClick={onBack}>Back to Dashboard</button>
                    <button className="report-print" onClick={() => window.print()}>Print Report</button>
                </div>
            </div>

            {loading ? (
                <div className="report-message">Loading attendance report...</div>
            ) : error ? (
                <div className="report-message">{error}</div>
            ) : (
                <>
                    <div className="report-summary">
                        <div className="report-summary-card">
                            <p>Total Records</p>
                            <h2>{records.length}</h2>
                        </div>
                        <div className="report-summary-card">
                            <p>Present Records</p>
                            <h2>{presentCount}</h2>
                        </div>
                        <div className="report-summary-card">
                            <p>Absent Records</p>
                            <h2>{absentCount}</h2>
                        </div>
                    </div>

                    <div className="report-table-box">
                        <h2>Student Attendance Details</h2>
                        <table className="report-table">
                            <thead>
                                <tr>
                                    <th>Sr. No.</th>
                                    <th>Student Name</th>
                                    <th>Email</th>
                                    <th>Date</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {records.length === 0 ? (
                                    <tr>
                                        <td colSpan="5">No attendance records found.</td>
                                    </tr>
                                ) : (
                                    records.map((record, index) => (
                                        <tr key={`${record.email}-${record.attendance_date}-${index}`}>
                                            <td>{index + 1}</td>
                                            <td>{record.name}</td>
                                            <td>{record.email}</td>
                                            <td>{formatDate(record.attendance_date)}</td>
                                            <td className={record.status === "Present" ? "report-status-present" : "report-status-absent"}>
                                                {record.status}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </div>
    );
}

export default Report;
