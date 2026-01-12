import React from "react";
import { Modal, Form } from "react-bootstrap";
import { FiClock, FiBook, FiBarChart2, FiPlayCircle, FiSettings } from "react-icons/fi";
import styles from "./CustomizeModal.module.css";
import { Sparkles } from "lucide-react";
import { LuBookOpen, LuSettings } from "react-icons/lu";
import { IoCloseOutline } from "react-icons/io5";

export default function CustomizeModal({ show, onHide, widgets, onToggle }) {
  const widgetList = [
    {
      key: "metrixBox",
      title: "Learning Stats",
      desc: "Watch time, courses completed, and certificates earned",
      icon: <FiClock />,
    },
    {
      key: "learningInsights",
      title: "Learning Insights",
      desc: "Category distribution chart with progress visualization",
      icon: <Sparkles size={18} />,
    },
    {
      key: "assignments",
      title: "Assignments",
      desc: "Manager assigned tasks and deadlines",
      icon: <LuBookOpen />,
    },
    {
      key: "continueLearning",
      title: "Continue Learning",
      desc: "In-progress courses with quick access",
      icon: <FiPlayCircle />,
    },
  ];

  return (
    <Modal show={show} onHide={onHide} centered className={styles.modalWrapper}>
      <div className={styles.modalContent}>
        {/* ===== Header ===== */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <div className={styles.iconBox}>
              <LuSettings />
            </div>
            <div>
              <h5>Customize Dashboard</h5>
              <p>Choose Which Widgets To Display On Your Dashboard</p>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={onHide}><IoCloseOutline /></button>
        </div>

        {/* ===== Widget List ===== */}
        <div className={styles.widgetList}>
          {widgetList.map((widget) => (
            <div key={widget.key} className={styles.widgetItem}>
              <div className={styles.widgetLeft}>
                <div className={styles.widgetIcon}>{widget.icon}</div>
                <div>
                  <h6>{widget.title}</h6>
                  <p>{widget.desc}</p>
                  {widgets[widget.key] && (
                    <span className={styles.activeTag}>ACTIVE</span>
                  )}
                </div>
              </div>

              <label className={styles.switch}>
                <input
                  type="checkbox"
                  id={widget.key}
                  checked={widgets[widget.key]}
                  onChange={() => onToggle(widget.key)}
                />
                <span className={styles.slider}></span>
              </label>
            </div>
          ))}
        </div>

        {/* ===== Footer ===== */}
        <div className={styles.footer}>
          <span><Sparkles size={14} style={{ color: "#532076", marginRight: "5px" }} /> Changes save automatically</span>
          <p>
            Powered by <span className={styles.footerlogo}>Zevlo</span>
          </p>
        </div>
      </div>
    </Modal>
  );
}
