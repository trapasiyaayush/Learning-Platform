import React from "react";
import styles from "./ReviewStep.module.css";

const ReviewStep = ({ data }) => {

  return (
    <div className={styles.container}>
      <h4 className={styles.heading}>Review & Publish</h4>
      <p className={styles.subText}>Review your course before publishing</p>

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Course Overview</h3>

        <div className={styles.overviewGrid}>
          <div>
            <p className={styles.label}>Title</p>
            <p className={styles.value}>{data?.title || "Not set"}</p>
          </div>
          <div>
            <p className={styles.label}>Category</p>
            <p className={styles.value}>{data?.category || "Not set"}</p>
          </div>
          <div>
            <p className={styles.label}>Level</p>
            <p className={styles.value}>{data?.level || "Not set"}</p>
          </div>
          <div>
            <p className={styles.label}>Duration</p>
            <p className={styles.value}>{data?.duration || "Not set"}</p>
          </div>
        </div>
      </div>

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Content Summary</h3>
        <div className={styles.badgeContainer}>
          <span className={styles.badge}>
            {data?.modules || 1} Module{data?.modules > 1 ? "s" : ""}
          </span>
          <span className={styles.badge}>
            {data?.lessons || 1} Lesson{data?.lessons > 1 ? "s" : ""}
          </span>
          <span className={styles.badge}>
            {data?.assignments || 1} Assignment{data?.assignments > 1 ? "s" : ""}
          </span>
        </div>
      </div>

      <div className={styles.noteBox}>
        Once published, this course will be visible to all employees.
        You can still make edits <br />  after publishing.
      </div>
    </div>
  );
};

export default ReviewStep;
