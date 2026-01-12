import React from "react";
import styles from "./ContinueLearning.module.css";
import { FaPaperPlane } from "react-icons/fa";
import { LuSend } from "react-icons/lu";
import { useNavigate } from "react-router-dom";

export default function ContinueLearning() {
  const navigate = useNavigate();
  const courses = [
    {
      category: "Development",
      chapters: "10 Chapters",
      title: "Advanced React Development",
      topics: "4 / 10 topics",
      progress: 45,
      members: ["B", "C", "D", "E"],
    },
    {
      category: "Design",
      chapters: "6 Chapters",
      title: "UX Design Principles",
      topics: "3 / 6 topics",
      progress: 65,
      members: ["B", "C", "D", "E"],
    },
  ];

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h4 className={styles.title}>Continue Learning</h4>
          <p className={styles.subtitle}>Short subtext</p>
        </div>
        <button className={styles.viewAll}>View All</button>
      </div>

      <div className={styles.cardList}>
        {courses.map((course, index) => (
          <div className={styles.card} onClick={() => navigate("/employee/CourseDetails")} key={index}>
            <div className={styles.cardContent}>
              <div className={styles.badges}>
                <span className={`${styles.badge} ${styles.blueBadge}`}>
                  {course.category}
                </span>
                <span className={`${styles.badge} ${styles.purpleBadge}`}>
                  {course.chapters}
                </span>
              </div>

              <div className={styles.textSection}>
                <h4 className={styles.courseTitle}>{course.title}</h4>
                <p className={styles.courseTopics}>{course.topics}</p>
              </div>

              <button className={styles.continueButton}>
                <LuSend className={styles.icon} />
                Continue
              </button>

              <div className={styles.progressCircle}>
                <svg width="64" height="64" className={styles.progressSvg}>
                  <circle
                    cx="32"
                    cy="32"
                    r="28"
                    stroke="#e5e7eb"
                    strokeWidth="4"
                    fill="none"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r="28"
                    stroke="#7c3aed"
                    strokeWidth="4"
                    fill="none"
                    strokeDasharray={`${(course.progress / 100) * 176} ${176 - (course.progress / 100) * 176
                      }`}
                    strokeLinecap="round"
                    className={styles.progressActive}
                  />
                </svg>
                <div className={styles.progressText}>{course.progress}%</div>
              </div>

              <div className={styles.membersSection}>
                <p className={styles.membersTitle}>Members</p>
                <div className={styles.memberIcons}>
                  {course.members.map((m, i) => (
                    <div key={i} className={styles.memberCircle}>
                      {m}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}