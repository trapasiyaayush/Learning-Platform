import React, { useState } from "react";
import styles from "./Notification.module.css";
import { Mail, Smartphone } from "lucide-react";

const Notification = () => {
  const [preferences, setPreferences] = useState({
    email: true,
    push: true,
    courseReminders: true,
    assignmentAlerts: true,
    certificateNotifications: true,
  });

  const toggle = (key) => {
    setPreferences((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <h3>Notification Preferences</h3>
        <p>Choose how you want to be notified</p>
      </div>

      {/* Delivery Methods */}
      <div className={styles.section}>
        <h4>Delivery Methods</h4>

        <div className={styles.row}>
          <div className={styles.info}>
            <div className={`${styles.icon} ${styles.emailIcon}`}>
              <Mail className={styles.iconSvg} />
            </div>
            <div>
              <p className={styles.title}>Email Notifications</p>
              <p className={styles.subtext}>Receive notifications via email</p>
            </div>
          </div>
          <label className={styles.switch}>
            <input
              type="checkbox"
              checked={preferences.email}
              onChange={() => toggle("email")}
            />
            <span className={styles.slider}></span>
          </label>
        </div>

        <div className={styles.row}>
          <div className={styles.info}>
            <div className={`${styles.icon} ${styles.pushIcon}`}>
              <Smartphone className={styles.iconSvg} />
            </div>
            <div>
              <p className={styles.title}>Push Notifications</p>
              <p className={styles.subtext}>
                Get push notifications on your device
              </p>
            </div>
          </div>
          <label className={styles.switch}>
            <input
              type="checkbox"
              checked={preferences.push}
              onChange={() => toggle("push")}
            />
            <span className={styles.slider}></span>
          </label>
        </div>
      </div>

      <hr className={styles.divider} />

      {/* Notification Types */}
      <div className={styles.section}>
        <h4>Notification Types</h4>

        <div className={styles.row}>
          <div>
            <p className={styles.title}>Course Reminders</p>
            <p className={styles.subtext}>
              Reminders about incomplete courses
            </p>
          </div>
          <label className={styles.switch}>
            <input
              type="checkbox"
              checked={preferences.courseReminders}
              onChange={() => toggle("courseReminders")}
            />
            <span className={styles.slider}></span>
          </label>
        </div>

        <div className={styles.row}>
          <div>
            <p className={styles.title}>Assignment Alerts</p>
            <p className={styles.subtext}>
              Notifications for new assignments and deadlines
            </p>
          </div>
          <label className={styles.switch}>
            <input
              type="checkbox"
              checked={preferences.assignmentAlerts}
              onChange={() => toggle("assignmentAlerts")}
            />
            <span className={styles.slider}></span>
          </label>
        </div>

        <div className={styles.row}>
          <div>
            <p className={styles.title}>Certificate Notifications</p>
            <p className={styles.subtext}>
              Get notified when you earn certificates
            </p>
          </div>
          <label className={styles.switch}>
            <input
              type="checkbox"
              checked={preferences.certificateNotifications}
              onChange={() => toggle("certificateNotifications")}
            />
            <span className={styles.slider}></span>
          </label>
        </div>
      </div>
    </div>
  );
};

export default Notification;
