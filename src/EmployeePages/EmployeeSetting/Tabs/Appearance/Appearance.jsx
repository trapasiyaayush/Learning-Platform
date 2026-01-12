import React, { useState } from "react";
import styles from "./Appearance.module.css";
import { Palette, Eye, Globe } from "lucide-react";

export default function Appearance() {
  const [toggles, setToggles] = useState({
    darkMode: false,
    compactMode: false,
    videoAutoplay: true,
  });

  const handleToggle = (key) => {
    setToggles((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3>Appearance Settings</h3>
        <p>Customize how Zevlo looks for you</p>
      </div>

      <div className={styles.section}>
        {/* Dark Mode */}
        <div className={styles.row}>
          <div className={styles.left}>
            <div className={`${styles.iconBox} ${styles.darkIcon}`}>
              <Palette size={20} />
            </div>
            <div>
              <p className={styles.title}>Dark Mode</p>
              <p className={styles.desc}>Use dark theme across the app</p>
              <span className={styles.badge}>Coming Soon</span>
            </div>
          </div>
          <label className={styles.switch}>
            <input
              type="checkbox"
              checked={toggles.darkMode}
              onChange={() => handleToggle("darkMode")}
              disabled
            />
            <span className={styles.slider}></span>
          </label>
        </div>

        {/* Compact Mode */}
        <div className={styles.row}>
          <div className={styles.left}>
            <div className={`${styles.iconBox} ${styles.compactIcon}`}>
              <Eye size={20} />
            </div>
            <div>
              <p className={styles.title}>Compact Mode</p>
              <p className={styles.desc}>
                Show more content with reduced spacing
              </p>
            </div>
          </div>
          <label className={styles.switch}>
            <input
              type="checkbox"
              checked={toggles.compactMode}
              onChange={() => handleToggle("compactMode")}
            />
            <span className={styles.slider}></span>
          </label>
        </div>

        {/* Video Autoplay */}
        <div className={styles.row}>
          <div className={styles.left}>
            <div className={`${styles.iconBox} ${styles.videoIcon}`}>
              <Globe size={20} />
            </div>
            <div>
              <p className={styles.title}>Video Autoplay</p>
              <p className={styles.desc}>Automatically play next lesson</p>
            </div>
          </div>
          <label className={styles.switch}>
            <input
              type="checkbox"
              checked={toggles.videoAutoplay}
              onChange={() => handleToggle("videoAutoplay")}
            />
            <span className={styles.slider}></span>
          </label>
        </div>
      </div>

      <hr className={styles.divider} />

      <div className={styles.languageSection}>
        <h4>Language & Region</h4>
        <label htmlFor="language">Language</label>
        <select id="language" className={styles.select}>
          <option>English (US)</option>
          <option>English (UK)</option>
          <option>Spanish</option>
          <option>French</option>
          <option>German</option>
        </select>
      </div>
    </div>
  );
}
