import React, { useState } from "react";
import styles from "./EmployeeSetting.module.css";
import { User, Bell, Palette, Shield, Lock, X } from "lucide-react";
import { div } from "framer-motion/client";
import Profile from "./Tabs/Profile/Profile";
import Notification from "./Tabs/Notification/Notification";
import Appearance from "./Tabs/Appearance/Appearance";

import Privacy from "./Tabs/Privacy/Privacy";
import AccountSettings from "./Tabs/AccountSettings/AccountSettings";
import { LuSettings } from "react-icons/lu";

export default function EmployeeSetting({ onClose }) {
  const menuItems = [
    { label: "Profile", icon: <User size={16} />, component: <Profile /> },
    { label: "Notifications", icon: <Bell size={16} />, component: <Notification /> },
    { label: "Appearance", icon: <Palette size={16} />, component: <Appearance /> },
    { label: "Privacy", icon: <Shield size={16} />, component: <Privacy /> },
    { label: "Account", icon: <Lock size={16} />, component: <AccountSettings /> },
  ];

  const [activeIndex, setActiveIndex] = useState(0);
  const ActiveComponent = menuItems[activeIndex].component;

  return (
    <div className={styles.overlay}>
      <div className={styles.dialogWrapper}>
        {/* Header Section */}

        <div className={styles.dialogHeader}>
          <div className={styles.headericons} onClick={onClose}>
            <X size={14} />
          </div>
          <div className={styles.headerOverlay}></div>
          <div className={styles.headerContent}>
            <div className={styles.headerLeft}>
              <div className={styles.logoBox}><LuSettings /></div>
              <div>
                <h2>Settings</h2>
                <p>Manage Your Account And Preferences</p>
              </div>
            </div>

          </div>
        </div>


        <div className={styles.dialogBody}>
          {/* Sidebar */}
          <div className={styles.sidebar}>
            {menuItems.map((item, index) => (
              <button
                key={item.label}
                onClick={() => setActiveIndex(index)}
                className={`${styles.menuButton} ${activeIndex === index ? styles.activeMenu : ""
                  }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          {/* Content Area */}
          <div className={styles.mainContent}>{ActiveComponent}</div>


        </div>

        <div className={styles.footerWrapper}>
          <div className={styles.footerContent}>
            <div className={styles.leftSection}>
              <Shield size={14} className={styles.shieldIcon} />
              <span>Your data is secure and encrypted</span>
            </div>

            <div className={styles.rightSection}>
              <span>Powered by</span>
              <span className={styles.brandText}>Zevlo</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}