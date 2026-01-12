import React, { useState } from "react";
import styles from "./AccountSettings.module.css";
import { Shield, Check, Trash2 } from "lucide-react";

const AccountSettings = () => {
  const [passwords, setPasswords] = useState({
    current: "",
    new: "",
    confirm: "",
  });

  const [is2FAEnabled, setIs2FAEnabled] = useState(true);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setPasswords((prev) => ({ ...prev, [name]: value }));
  };

  const handlePasswordUpdate = (e) => {
    e.preventDefault();
    console.log("Password update payload:", passwords);
  };

  const handleManage2FA = () => {
    console.log("Navigate or open 2FA modal");
  };

  const handleDeleteAccount = () => {
    console.log("Delete account request");
  };

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <h3>Account Settings</h3>
        <p>Manage your account and security</p>
      </div>

      {/* Password Section */}
      <form onSubmit={handlePasswordUpdate} className={styles.section}>
        <h4>Password</h4>
        <div className={styles.inputGroup}>
          <label>Current Password</label>
          <input
            type="password"
            name="current"
            value={passwords.current}
            onChange={handleChange}
            placeholder="••••••••"
          />
        </div>

        <div className={styles.inputGroup}>
          <label>New Password</label>
          <input
            type="password"
            name="new"
            value={passwords.new}
            onChange={handleChange}
            placeholder="••••••••"
          />
        </div>

        <div className={styles.inputGroup}>
          <label>Confirm New Password</label>
          <input
            type="password"
            name="confirm"
            value={passwords.confirm}
            onChange={handleChange}
            placeholder="••••••••"
          />
        </div>

        <button type="submit" className={styles.updateBtn}>
          Update Password
        </button>
      </form>

      <hr className={styles.divider} />

      {/* 2FA Section */}
      <div className={styles.section}>
        <h4>Two-Factor Authentication</h4>

        <div className={styles.card}>
          <div className={styles.cardLeft}>
            <div className={styles.iconWrapper}>
              <Shield className={styles.iconShield} />
            </div>
            <div>
              <p className={styles.cardTitle}>2FA Enabled</p>
              <p className={styles.cardSub}>Your account is protected</p>
            </div>
          </div>

          {is2FAEnabled && (
            <span className={styles.activeBadge}>
              <Check size={14} /> Active
            </span>
          )}
        </div>

        <button onClick={handleManage2FA} className={styles.secondaryBtn}>
          Manage 2FA Settings
        </button>
      </div>

      <hr className={styles.divider} />

      {/* Danger Zone */}
      <div className={styles.section}>
        <h4 className={styles.dangerTitle}>Danger Zone</h4>
        <button
          onClick={handleDeleteAccount}
          className={styles.deleteBtn}
          type="button"
        >
          <Trash2 size={16} />
          Delete Account
        </button>
        <p className={styles.deleteText}>
          Permanently delete your account and all associated data
        </p>
      </div>
    </div>
  );
};

export default AccountSettings;
