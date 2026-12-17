
import React, { useState } from "react";

function Students({
  students = [],
  onBack,
  onDeleteStudent,
  onUpdateStudent
}) {
  const [editStudent, setEditStudent] = useState(null);
  const [name, setName] = useState("");
  const [course, setCourse] = useState("");

  const handleEdit = (student) => {
    setEditStudent(student);
    setName(student.name || "");
    setCourse(student.course || "");
  };

  const handleSave = async () => {
    if (!name.trim() || !course.trim()) {
      alert("Please enter name and course");
      return;
    }

    const success = await onUpdateStudent(
      editStudent.id,
      name,
      course
    );

    if (success) {
      alert("Student updated successfully!");
      setEditStudent(null);
    }
  };

  return (
    <div style={{ padding: "30px" }}>
      <button onClick={onBack}>← Back to Dashboard</button>

      <h1>Students Details</h1>
      <h3>Total Students: {students.length}</h3>

      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          marginTop: "20px"
        }}
      >
        <thead>
          <tr style={{ background: "#e9edff" }}>
            <th style={cell}>ID</th>
            <th style={cell}>Name</th>
            <th style={cell}>Email</th>
            <th style={cell}>Course</th>
            <th style={cell}>Action</th>
          </tr>
        </thead>

        <tbody>
          {students.length > 0 ? (
            students.map((student) => (
              <tr key={student.id}>
                <td style={cell}>{student.id}</td>
                <td style={cell}>{student.name}</td>
                <td style={cell}>{student.email}</td>
                <td style={cell}>
                  {student.course || "Not added"}
                </td>
                <td style={cell}>
                  <button
                    onClick={() => handleEdit(student)}
                    style={editButton}
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => {
                      if (
                        window.confirm(
                          "Are you sure you want to delete this student?"
                        )
                      ) {
                        onDeleteStudent(student.id);
                      }
                    }}
                    style={deleteButton}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="5" style={cell}>
                No students registered yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {editStudent && (
        <div style={{ marginTop: "25px" }}>
          <h2>Edit Student</h2>

          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Student Name"
            style={inputStyle}
          />

          <input
            value={course}
            onChange={(e) => setCourse(e.target.value)}
            placeholder="Course"
            style={inputStyle}
          />

          <button onClick={handleSave} style={editButton}>
            Save Changes
          </button>

          <button
            onClick={() => setEditStudent(null)}
            style={deleteButton}
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}

const cell = {
  padding: "15px",
  borderBottom: "1px solid #ddd",
  textAlign: "left"
};

const inputStyle = {
  padding: "10px",
  margin: "10px",
  display: "block",
  width: "250px"
};

const editButton = {
  background: "#2563eb",
  color: "white",
  padding: "9px 15px",
  border: "none",
  borderRadius: "5px",
  marginRight: "8px",
  cursor: "pointer"
};

const deleteButton = {
  background: "#dc2626",
  color: "white",
  padding: "9px 15px",
  border: "none",
  borderRadius: "5px",
  cursor: "pointer"
};

export default Students;
