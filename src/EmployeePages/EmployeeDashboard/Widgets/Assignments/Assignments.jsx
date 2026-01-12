import React from "react";
import styles from "./Assignments.module.css";
import { FaBookOpen, FaUser, FaCalendarAlt, FaPaperPlane } from "react-icons/fa";
import { LuBookOpen, LuSend, LuUser } from "react-icons/lu";
import { FiCalendar, FiSend } from "react-icons/fi";

export default function Assignments() {
  const assignments = [
    {
      title: "Submit Style guide",
      course: "UI/UX Fundamentals",
      assignedBy: "Sarah Johnson",
      dueDate: "10/20/2025",
      status: "Active",
    },
    {
      title: "Submit Style guide",
      course: "UI/UX Fundamentals",
      assignedBy: "Sarah Johnson",
      dueDate: "10/20/2025",
      status: "Active",
    },
  ];

  return (
    <div className={styles.container}>

      <div className={styles.header}>
        <div>
          <h4 className={styles.title}>Assignments</h4>
          <p className={styles.subtitle}>Manager Assigned Tasks</p>
        </div>
        <button className={styles.askButton}>Ask for Assignment</button>
      </div>

      <div className={styles.cardContainer}>
        {assignments.map((assignment, index) => (
          <div className={styles.card} key={index}>

            <div className={styles.cardTop}>
              <div>
                <p className={styles.cardTitle}>{assignment.title}</p>
                <div className={styles.course}>
                  <LuBookOpen className={styles.iconBook} />
                  <span>{assignment.course}</span>
                </div>
              </div>
              <span className={styles.status}>{assignment.status}</span>
            </div>

            <div className={styles.infoRow}>

              <div className={styles.infoBox}>
                <span className={styles.label}>Assigned By</span>
                <div className={styles.infoValue}>
                  <LuUser User className={styles.iconUser} />
                  <span style={{ color: "#532076", fontWeight: "700" }}>{assignment.assignedBy}</span>
                </div>
              </div>
              <div className={styles.infoBoxBlue}>
                <span className={styles.label}>Due Date</span>
                <div className={styles.infoValue}>
                  <FiCalendar className={styles.iconCalendar} />
                  <span style={{ color: "#0092b8", fontWeight: "700" }}>{assignment.dueDate}</span>
                </div>
              </div>

              <button className={styles.submitButton}>
                <LuSend className={styles.iconSend} />
                Submit Assignment
              </button>
            </div>


          </div>
        ))}
      </div>
    </div>
  );
}
