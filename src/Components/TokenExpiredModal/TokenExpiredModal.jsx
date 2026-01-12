import React from "react";
import styles from "./TokenExpiredModal.module.css";

export default function TokenExpiredModal() {
  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.modalBox}>
        <h2 className={styles.title}>Session Expired</h2>
        <p className={styles.message}>Your session has expired. Please login again.</p>

        <button className={styles.btn} onClick={handleLogout}>
          Login Again
        </button>
      </div>
    </div>
  );
}
