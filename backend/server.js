
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const db = require("./config/db");

const app = express();

app.use(cors());
app.use(express.json());

// ===============================
// TEST BACKEND
// ===============================
app.get("/", (req, res) => {
    res.send("Attendance System Backend Working!");
});

// ===============================
// STUDENT REGISTRATION API
// ===============================
app.post("/register", async (req, res) => {
    const { name, email, password, course } = req.body;

    if (!name || !email || !password || !course) {
        return res.status(400).json({
            message: "Please fill all fields"
        });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        const sql = `
            INSERT INTO users
            (name, email, password, role, course)
            VALUES (?, ?, ?, ?, ?)
        `;

        db.query(
            sql,
            [name, email, hashedPassword, "student", course],
            (err, result) => {
                if (err) {
                    console.log("Registration Error:", err);
                    return res.status(400).json({
                        message: "Email already registered or database error"
                    });
                }

                res.json({
                    message: "Student registration successful!"
                });
            }
        );

    } catch (error) {
        console.log("Registration Error:", error);
        res.status(500).json({
            message: "Server error"
        });
    }
});

// ===============================
// LOGIN API - ADMIN AND STUDENT
// ===============================
app.post("/login", (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: "Please enter email and password"
        });
    }

    const sql = "SELECT * FROM users WHERE email = ?";

    db.query(sql, [email], async (err, result) => {
        if (err) {
            console.log("Login Database Error:", err);
            return res.status(500).json({
                message: "Database error"
            });
        }

        if (result.length === 0) {
            return res.status(401).json({
                message: "User not found"
            });
        }

        try {
            const user = result[0];

            const match = await bcrypt.compare(
                password,
                user.password
            );

            if (!match) {
                return res.status(401).json({
                    message: "Wrong password"
                });
            }

            const token = jwt.sign(
                {
                    id: user.id,
                    role: user.role
                },
                process.env.JWT_SECRET,
                {
                    expiresIn: "1d"
                }
            );

            res.json({
                message: "Login successful",
                token,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    course: user.course
                }
            });

        } catch (error) {
            console.log("Login Error:", error);
            res.status(500).json({
                message: "Login failed"
            });
        }
    });
});

// ===============================
// GET ALL REGISTERED USERS
// ===============================
app.get("/users", (req, res) => {
    const sql = `
        SELECT id, name, email, role, course
        FROM users
    `;

    db.query(sql, (err, results) => {
        if (err) {
            console.log("Users Error:", err);
            return res.status(500).json({
                message: "Database error"
            });
        }

        res.json(results);
    });
});

// ===============================
// UPDATE STUDENT API
// ===============================
app.put("/users/:id", (req, res) => {
    const studentId = req.params.id;
    const { name, course } = req.body;

    if (
        !name ||
        !name.trim() ||
        !course ||
        !course.trim()
    ) {
        return res.status(400).json({
            message: "Name and course are required"
        });
    }

    const sql = `
        UPDATE users
        SET name = ?, course = ?
        WHERE id = ? AND role = 'student'
    `;

    db.query(
        sql,
        [name.trim(), course.trim(), studentId],
        (err, result) => {
            if (err) {
                console.log("Update Student Error:", err);
                return res.status(500).json({
                    message: "Unable to update student"
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Student not found"
                });
            }

            res.json({
                message: "Student details updated successfully!"
            });
        }
    );
});

// ===============================
// MARK STUDENT ATTENDANCE
// ===============================
app.post("/attendance", (req, res) => {
    const { student_id, attendance_date, status } = req.body;

    if (!student_id || !attendance_date || !status) {
        return res.status(400).json({
            message: "Please fill all fields"
        });
    }

    if (!["Present", "Absent"].includes(status)) {
        return res.status(400).json({
            message: "Invalid attendance status"
        });
    }

    const sql = `
        INSERT INTO attendance
        (student_id, attendance_date, status)
        VALUES (?, ?, ?)
        ON DUPLICATE KEY UPDATE status = ?
    `;

    db.query(
        sql,
        [student_id, attendance_date, status, status],
        (err, result) => {
            if (err) {
                console.log("Attendance Error:", err);
                return res.status(500).json({
                    message: "Attendance not saved"
                });
            }

            res.json({
                message: "Attendance saved successfully!"
            });
        }
    );
});

// ===============================
// GET INDIVIDUAL STUDENT ATTENDANCE
// ===============================
app.get("/attendance/:studentId", (req, res) => {
    const studentId = req.params.studentId;

    const sql = `
        SELECT attendance_date, status
        FROM attendance
        WHERE student_id = ?
        ORDER BY attendance_date DESC
    `;

    db.query(sql, [studentId], (err, results) => {
        if (err) {
            console.log("Student Attendance Error:", err);
            return res.status(500).json({
                message: "Unable to get attendance"
            });
        }

        res.json(results);
    });
});

// ===============================
// GET ALL ATTENDANCE - ADMIN REPORT
// ===============================
app.get("/attendance", (req, res) => {
    const sql = `
        SELECT
            users.id AS student_id,
            users.name,
            users.email,
            users.course,
            attendance.attendance_date,
            attendance.status
        FROM attendance
        JOIN users
        ON attendance.student_id = users.id
        ORDER BY attendance.attendance_date DESC
    `;

    db.query(sql, (err, results) => {
        if (err) {
            console.log("Report Error:", err);
            return res.status(500).json({
                message: "Unable to load attendance report"
            });
        }

        res.json(results);
    });
});

// ===============================
// DELETE STUDENT API
// ===============================
app.delete("/users/:id", (req, res) => {
    const studentId = req.params.id;

    db.beginTransaction((err) => {
        if (err) {
            return res.status(500).json({
                message: "Database error"
            });
        }

        db.query(
            "DELETE FROM attendance WHERE student_id = ?",
            [studentId],
            (err) => {
                if (err) {
                    return db.rollback(() => {
                        res.status(500).json({
                            message: "Unable to delete attendance"
                        });
                    });
                }

                db.query(
                    "DELETE FROM users WHERE id = ? AND role = 'student'",
                    [studentId],
                    (err, result) => {
                        if (err) {
                            return db.rollback(() => {
                                res.status(500).json({
                                    message: "Unable to delete student"
                                });
                            });
                        }

                        if (result.affectedRows === 0) {
                            return db.rollback(() => {
                                res.status(404).json({
                                    message: "Student not found"
                                });
                            });
                        }

                        db.commit((err) => {
                            if (err) {
                                return db.rollback(() => {
                                    res.status(500).json({
                                        message: "Delete failed"
                                    });
                                });
                            }

                            res.json({
                                message: "Student deleted successfully!"
                            });
                        });
                    }
                );
            }
        );
    });
});

// ===============================
// START SERVER
// ===============================
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
