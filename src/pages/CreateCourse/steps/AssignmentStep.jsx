 import React, { useState, useEffect } from "react";
import styles from "./AssignmentStep.module.css";
import { Trash2, Plus } from "lucide-react";

const AssignmentStep = ({ assignments, setAssignments }) => {
  const [localAssignments, setLocalAssignments] = useState(
    assignments || [{ title: "", description: "", dueDate: "" }]
  );

  useEffect(() => {
    setAssignments(localAssignments);
  }, [localAssignments]);

  const handleChange = (index, field, value) => {
    const updated = [...localAssignments];
    updated[index][field] = value;
    setLocalAssignments(updated);
  };

  
  const addAssignment = () => {
    setLocalAssignments([
      ...localAssignments,
      { title: "", description: "", dueDate: "" },
    ]);
  };


  const removeAssignment = (index) => {
    const updated = localAssignments.filter((_, i) => i !== index);
    setLocalAssignments(updated);
  };

  return (
    <div className={styles.wrapper}>
      <h4 className={styles.title}>Assignments</h4>
      <p className={styles.subtitle}>Create assignments for your course</p>

      {localAssignments.map((assignment, index) => (
        <div key={index} className={styles.assignmentBox}>
          <div className={styles.header}>
            <h4 className={styles.assignmentTitle}>Assignment {index + 1}</h4>
            {localAssignments.length > 1 && (
              <button
                className={styles.deleteBtn}
                onClick={() => removeAssignment(index)}
              >
                <Trash2 size={18} />
              </button>
            )}
          </div>

          <div className={styles.inputGroup}>
            <label>Assignment Title</label>
            <input
              type="text"
              placeholder="e.g., Build a React Component"
              value={assignment.title}
              onChange={(e) => handleChange(index, "title", e.target.value)}
            />
          </div>

          <div className={styles.inputGroup}>
            <label>Description</label>
            <textarea
              rows={3}
              placeholder="Describe the assignment..."
              value={assignment.description}
              onChange={(e) =>
                handleChange(index, "description", e.target.value)
              }
            />
          </div>

          <div className={styles.inputGroup}>
            <label>Due Date (Days after enrollment)</label>
            <input
              type="text"
              placeholder="e.g., 7 days"
              value={assignment.dueDate}
              onChange={(e) => handleChange(index, "dueDate", e.target.value)}
            />
          </div>
        </div>
      ))}

      <button className={styles.addBtn} onClick={addAssignment}>
        <Plus size={16} /> Add Assignment
      </button>
    </div>
  );
};

export default AssignmentStep;