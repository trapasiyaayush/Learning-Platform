import React, { useState } from "react";
import styles from "./Privacy.module.css";
import { User, Eye, Shield, Download } from "lucide-react";

export default function Privacy() {
  const [toggles, setToggles] = useState({
    publicProfile: false,
    showProgress: true,
    dataSharing: false,
  });

  const handleToggle = (key) => {
    setToggles((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className={styles.container}>
      {/* Header */}
      <div>
        <h3 className={styles.heading}>Privacy & Security</h3>
        <p className={styles.subheading}>
          Control your privacy settings and data
        </p>
      </div>

      {/* Toggle Section */}
      <div className={styles.section}>
        {/* Public Profile */}
        <div className={styles.row}>
          <div className={styles.left}>
            <div className={`${styles.iconBox} ${styles.purpleBg}`}>
              <User size={20} />
            </div>
            <div>
              <p className={styles.title}>Public Profile</p>
              <p className={styles.desc}>Allow others to view your profile</p>
            </div>
          </div>

          <label className={styles.switch}>
            <input
              type="checkbox"
              checked={toggles.publicProfile}
              onChange={() => handleToggle("publicProfile")}
            />
            <span className={styles.slider}></span>
          </label>
        </div>

        {/* Show Learning Progress */}
        <div className={styles.row}>
          <div className={styles.left}>
            <div className={`${styles.iconBox} ${styles.blueBg}`}>
              <Eye size={20} />
            </div>
            <div>
              <p className={styles.title}>Show Learning Progress</p>
              <p className={styles.desc}>
                Display your progress to team members
              </p>
            </div>
          </div>

          <label className={styles.switch}>
            <input
              type="checkbox"
              checked={toggles.showProgress}
              onChange={() => handleToggle("showProgress")}
            />
            <span className={styles.slider}></span>
          </label>
        </div>

        {/* Data Sharing */}
        <div className={styles.row}>
          <div className={styles.left}>
            <div className={`${styles.iconBox} ${styles.greenBg}`}>
              <Shield size={20} />
            </div>
            <div>
              <p className={styles.title}>Data Sharing</p>
              <p className={styles.desc}>
                Share anonymized learning data for improvements
              </p>
            </div>
          </div>

          <label className={styles.switch}>
            <input
              type="checkbox"
              checked={toggles.dataSharing}
              onChange={() => handleToggle("dataSharing")}
            />
            <span className={styles.slider}></span>
          </label>
        </div>
      </div>

      <hr className={styles.divider} />

      {/* Data Management Section */}
      <div className={styles.dataSection}>
        <h4 className={styles.dataHeading}>Data Management</h4>

        <div className={styles.downloadBox}>
          <button className={styles.downloadBtn}>
            <Download size={16} />
            Download My Data
          </button>
          <p className={styles.note}>
            Download a copy of your learning data and progress
          </p>
        </div>
      </div>
    </div>
  );
}
