import React from "react";
import styles from "./StepSidebar.module.css";
import { FaArrowLeft } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

const StepSidebar = ({ steps, currentStep }) => {
  const navigate = useNavigate();
  const progressHeight = (currentStep / (steps.length - 1)) * 88;

  return (
    <div className={styles.sidebar}>
      <button className={styles.backbtn} onClick={() => navigate("/content")}><FaArrowLeft />Back to Content</button>

      <div className={styles.stepsWrapper}>
        <div className={styles.line}></div>
        <div
          className={styles.progressLine}
          style={{ height: `${progressHeight}%` }}
        ></div>

        <div className={styles.steps}>
          {steps.map((step, index) => (
            <div
              key={index}
              className={`${styles.stepItem} ${index === currentStep
                ? styles.active
                : index < currentStep
                  ? styles.completed
                  : ""
                }`}
            >
              <div className={styles.iconCircle}>
                <h3 className="mb-0">{index < currentStep ? "✓" : index + 1}</h3>
              </div>
              <div className={styles.textBox}>
                <h4>{step.title}</h4>
                <span>{step.subtitle}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default StepSidebar;
