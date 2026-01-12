import React from "react";
import styles from "./MetrixBox.module.css";
import { Clock, BookOpen, Award, ArrowUp } from "lucide-react";

export default function MetrixBox() {
  const data = [
    {
      title: "Watch Time",
      value: "560",
      unit: "min",
      change: "12% vs Last month",
      icon: <Clock className={`${styles.iconSvg}`} />,
      bgColor: "#f3e8ff",
    },
    {
      title: "Courses Completed",
      value: "12",
      change: "8% vs Last month",
      icon: <BookOpen className={`${styles.iconSvg}`} />,
      bgColor: "#f3e8ff",
    },
    {
      title: "Certificates Earned",
      value: "03",
      icon: <Award className={`${styles.iconSvg}`} />,
      bgColor: "#f3e8ff",
    },
  ];

  return (
    <div className={styles.metrixGrid}>
      {data.map((item, index) => (
        <div key={index} className={styles.card}>
          <div className={styles.cardContent}>
            <div className={styles.iconWrapper} style={{ backgroundColor: item.bgColor }}>
              {item.icon}
            </div>
            <div className={styles.textSection}>
              <p className={styles.title}>{item.title}</p>
              <div className={styles.valueRow}>
                <h3 className={styles.value}>{item.value}</h3>
                {item.unit && <span className={styles.unit}>{item.unit}</span>}
              </div>
              {item.change && (
                <div className={styles.changeRow}>
                  <ArrowUp className={styles.changeIcon} />
                  <span>{item.change}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
