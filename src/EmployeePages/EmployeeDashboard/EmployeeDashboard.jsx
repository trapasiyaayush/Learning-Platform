import React, { useEffect, useState } from "react";
import MetrixBox from "./Widgets/MetrixBox/MetrixBox";
import LearningInsights from "./Widgets/LearningInsights/LearningInsights";
import Assignments from "./Widgets/Assignments/Assignments";
import ContinueLearning from "./Widgets/ContinueLearning/ContinueLearning";
import CustomizeModal from "./CustomizeModal/CustomizeModal";
import styles from './EmployeeDashboard.module.css'
import { LuSettings } from "react-icons/lu";

export default function EmployeeDashboard() {
  const [showModal, setShowModal] = useState(false);


  const [widgets, setWidgets] = useState(() => {
    const saved = localStorage.getItem("dashboardWidgets");
    return saved ? JSON.parse(saved) : {
      metrixBox: true,
      learningInsights: true,
      assignments: true,
      continueLearning: true,
    }
  })


  useEffect(() => {
    localStorage.setItem("dashboardWidgets", JSON.stringify(widgets))
  }, [widgets])

  const handleToggle = (key) => {
    setWidgets((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="container-fluid p-0">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-2">
        <div>
          <h2 className={styles.heading}>Dashboard</h2>
          <p className={styles.subHeading}>Welcome back! Here’s your learning overview.</p>
        </div>

        <button
          className={styles.customizeButton}
          onClick={() => setShowModal(true)}
        >
          <LuSettings size={10} /> Customize Dashboard
        </button>
      </div>

      {/* Widgets */}
      {widgets.metrixBox && <MetrixBox />}
      {widgets.learningInsights && <LearningInsights />}

      <div
        className={`${styles.widgetSection} `}
        // ${!widgets.assignments || !widgets.continueLearning ? styles.singleColumn: ""}
      >
        {widgets.assignments && <Assignments />}
        {widgets.continueLearning && <ContinueLearning />}
      </div>

      {/* Modal */}
      <CustomizeModal
        show={showModal}
        onHide={() => setShowModal(false)}
        widgets={widgets}
        onToggle={handleToggle}
      />
    </div>
  );
}
