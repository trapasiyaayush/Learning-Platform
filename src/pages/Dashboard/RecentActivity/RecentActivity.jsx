import React, { useState, useEffect } from "react";
import styles from "./RecentActivity.module.css";

export default function RecentActivity({ ActivityData = [] }) {
  // console.log('ActivityData: ', ActivityData);
  const [showAll, setShowAll] = useState(false);


  function formatTimeAgo(dateString) {
    const date = new Date(dateString);//convert utc time to local
    const now = new Date();//current date

    const diffMs = now - date;

    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHr = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHr / 24);

    if (diffSec < 60) return "just now";
    if (diffMin < 60) return `${diffMin} minutes ago`;
    if (diffHr < 24) return `${diffHr} hours ago`;

    if (diffDay === 1) return "yesterday";

    return `${diffDay} days ago`;
  }

  const visibleActivities = showAll ? ActivityData : ActivityData.slice(0, 4);

  return (
    <div className={styles.card}>
      <h4 className={styles.title}>Recent Activity</h4>
      <p className={styles.subtitle}>Latest user activities</p>
      {ActivityData.length === 0 ? (
        <p style={{ padding: 40, textAlign: "center", fontWeight: "500" }}>No Recent Activity Found</p>
      ) : (
        <>
          <ul className={styles.list}>
            {visibleActivities.map((item) => (
              <li key={item._id} className={styles.listItem}>
                <div className={styles.avatar}>
                  {item.username.charAt(0).toUpperCase()}
                </div>
                <div className={styles.details}>
                  <p className={styles.text}>
                    <span className={styles.name}>{item.username}</span>{" "}
                    <span className={styles.action}>{item.activity}</span>{" "}
                    <span className={styles.course}>{item.courseName}</span>
                  </p>
                  <p className={styles.time}>{formatTimeAgo(item.time)}</p>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      {ActivityData.length > 4 && (
        <button
          className={styles.readMoreBtn}
          onClick={() => setShowAll(!showAll)}
        >
          {showAll ? "Show Less" : "Read More"}
        </button>
      )}
    </div>
  );
}
