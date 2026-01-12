import React from "react";
import styles from "./LearningInsights.module.css";
import { Sparkles, ArrowUp } from "lucide-react";

export default function LearningInsights() {
  const insights = [
    {
      id: 1,
      title: "Design",
      progress: 35,
      emoji: "🎨",
      color: "#532076",
      bg: "rgba(83, 32, 118, 0.082)",
    },
    {
      id: 2,
      title: "Engineering",
      progress: 28,
      emoji: "⚙️",
      color: "#0891b2",
      bg: "rgba(8, 145, 178, 0.082)",
    },
    {
      id: 3,
      title: "Leadership",
      progress: 20,
      emoji: "👔",
      color: "#7c3aed",
      bg: "rgba(124, 58, 237, 0.082)",
    },
    {
      id: 4,
      title: "Marketing",
      progress: 10,
      emoji: "📊",
      color: "#ec4899",
      bg: "rgba(236, 72, 153, 0.082)",
    },
    {
      id: 5,
      title: "Analytics",
      progress: 7,
      emoji: "📈",
      color: "#f59e0b",
      bg: "rgba(245, 158, 11, 0.082)",
    },
  ];

  return (
    <div className={styles.card}>
      {/* Header */}

      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <Sparkles className={styles.sparkIcon} />
          <div>
            <h4 className={styles.title}>Learning Insights</h4>
            <p className={styles.subtitle}>Course Completion By Category</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className={styles.content}>
        {insights.map((item) => (
          <div className={styles.row} key={item.id}>
            <div className={styles.rowHeader}>
              <div className={styles.left}>
                <div
                  className={styles.iconBox}
                  style={{ backgroundColor: item.bg }}
                >
                  <span>{item.emoji}</span>
                </div>

                <div>
                  <p className={styles.rowTitle}>{item.title}</p>
                  <div className={styles.progressInfo}>
                    <span>Progress</span>
                    <ArrowUp className={styles.arrowIcon} />
                    <span className={styles.greenText}>5%</span>
                  </div>
                </div>
              </div>

              <div className={styles.right}>
                <p
                  className={styles.percentText}
                  style={{ color: item.color }}
                >
                  {item.progress}%
                </p>
              </div>
            </div>

            <div className={styles.progressBar}>
              <div
                className={styles.progressFill}
                style={{
                  width: `${item.progress}%`,
                  background: `linear-gradient(90deg, ${item.color} 0%, ${item.color}CC 100%)`,
                  "--progress": `${item.progress}%`,
                }}
              >
                <div className={styles.glow}></div>
              </div>

            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
