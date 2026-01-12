import React from "react";
import styles from "./AboutTab.module.css";
import { CircleCheck } from "lucide-react";

export default function AboutTab() {
  const learnItems = [
    "Understand core leadership principles",
    "Develop effective communication skills",
    "Build and motivate high-performing teams",
    "Make strategic decisions with confidence",
    "Navigate organizational challenges",
  ];

  return (
    <div className={styles.card}>
      {/* Card Header */}
      <div className={styles.cardHeader}>
        <h4 className={styles.cardTitle}>About this course</h4>
      </div>

      {/* Card Content */}
      <div className={styles.cardContent}>
        {/* What you'll learn */}
        <div>
          <h4 className={styles.sectionTitle}>What you'll learn</h4>
          <ul className={styles.learnList}>
            {learnItems.map((item, index) => (
              <li key={index} className={styles.learnItem}>
                <CircleCheck className={styles.icon} size={20} />
                <span style={{ color: "#4a5565", fontSize: "14px" }}>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Instructor Section */}
        <div>
          <h4 className={styles.sectionTitle}>Instructor</h4>
          <div className={styles.instructor}>
            <div className={styles.avatar}>M</div>
            <div>
              <p className={styles.instructorName}>Michael Chen</p>
              <p className={styles.instructorRole}>Senior Instructor</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
