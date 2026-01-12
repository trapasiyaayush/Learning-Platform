import React, { useEffect, useRef, useState } from "react";
import styles from "./CertificatePopup.module.css";
import { Lock, CirclePlay, X } from "lucide-react";
import { IoClose } from "react-icons/io5";
import { useNavigate } from "react-router-dom";
import html2canvas from "html2canvas";
import axios from "axios";
import axiosInstance from "../../../../api/axiosInstance";
import celebrationAnim from "/src/assets/Images/Premium Unlock.json";
import Lottie from "lottie-react";
import { getDecryptedItem } from "../../../../utils/secureStorage";
import toast from "react-hot-toast";
export default function CertificatePopup({
  progress,
  onClose,
  courseDetails,
  handleContinueLearning,
}) {
  // console.log("courseDetails: ", courseDetails?.isCloudCompleted);
  const AnimationKey = courseDetails?.isCloudCompleted
  const [showAnimation, setShowAnimation] = useState(!AnimationKey);   //! apply not with Animationkey
  const navigate = useNavigate();
  const remaining = 100 - progress;
  const userId = getDecryptedItem("user");

  // NEW: reference for the certificate UI
  const certificateRef = useRef(null);
  const handleSaveCertificate = async () => {
    const element = certificateRef.current;
    if (!element) return;
    // Convert to canvas
    const canvas = await html2canvas(element, {
      scale: 3,
    });

    const imgData = canvas.toDataURL("image/png");

    // Convert base64 → Blob → File
    const blob = await (await fetch(imgData)).blob();
    const file = new File([blob], "certificate.png", { type: "image/png" });

    const formData = new FormData();
    formData.append("files", file);
    formData.append("placeName", "/User/Certificate");
    // Upload to server
    const uploadCertificate = await axiosInstance.post(
      "/media/upload",
      formData
    );
    // console.log("uploadCertificate: ", uploadCertificate.data.data?.[0]);
    const url = uploadCertificate.data.data?.[0];
    if (uploadCertificate.data.data?.[0]){
      await axiosInstance.put("/user-course/update-cloud-status", {
        userId: userId,
        courseId: courseDetails?._id,
        cloudUploadUrl: url,
        isCloudCompleted: true,
      });
    }
    toast.success("Certificate Generated Successfully!");
  };

  const handleDownloadCertificate = ()=>{ 

  }
  useEffect(() => {
    if (!courseDetails?.isCloudCompleted) {
      handleSaveCertificate();
    }
  }, [showAnimation]);


  if (progress < 100) {
    return (
      <div className={styles.overlay} onClick={onClose}>
        <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
          <button className={styles.closeBtn} onClick={onClose}>
            <IoClose size={28} />
          </button>

          <div className={styles.content}>
            <div className={styles.iconCircle}>
              <Lock className={styles.icon} />
            </div>

            <h2 className={styles.title}>Certificate Locked</h2>
            <p className={styles.subtitle}>
              Complete the course to unlock your certificate
            </p>

            <p className={styles.infoText}>
              You're almost there! Complete the course to unlock your
              certificate.
            </p>

            <div className={styles.progressCard}>
              <div className={styles.progressHeader}>
                <span className={styles.progressLabel}>Course Progress</span>
                <span className={styles.progressPercent}>{progress}%</span>
              </div>

              <div className={styles.progressBar}>
                <div
                  className={styles.progressFill}
                  style={{ width: `${progress}%` }}
                ></div>
              </div>

              <p className={styles.remainingText}>
                {remaining}% remaining to unlock your certificate
              </p>
            </div>

            <div className={styles.buttonContainer}>
              <button
                className={styles.continueBtn}
                onClick={handleContinueLearning}
              >
                Continue Learning
                <CirclePlay size={16} className={styles.playIcon} />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (progress >= 100) {
    return (
      <div className={styles.overlay} onClick={onClose}>
        {showAnimation ? (
          // First show animation
          <div className={styles.animationContainer}>
            <Lottie
              animationData={celebrationAnim}
              loop={false}
              autoplay={true}
              onComplete={() => setShowAnimation(false)}
            />
          </div>
        ) : (
          <div
            className={styles.certificateModal}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.certificateHeader}>
              <div className={styles.sparkleBg}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={styles.sparkleIcon}
                >
                  <path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"></path>
                  <path d="M20 2v4"></path>
                  <path d="M22 4h-4"></path>
                  <circle cx="4" cy="20" r="2"></circle>
                </svg>
              </div>

              <div className={styles.headerContent}>
                <div className={styles.awardsection}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={styles.awardIcon}
                  >
                    <path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"></path>
                    <circle cx="12" cy="8" r="6"></circle>
                  </svg>
                </div>

                <h2 className={styles.congratsTitle}>Congratulations! 🎉</h2>
                <p className={styles.congratsSubtitle}>
                  You've successfully completed the course
                </p>
              </div>
            </div>

            {/* THIS IS THE AREA WE WILL CONVERT TO IMAGE */}
            <div className={styles.certificateBody}>
              <div className={styles.certificateCard} ref={certificateRef}>
                {/* Decorative Corners */}
                <div className={`${styles.corner} ${styles.topLeft}`}></div>
                <div className={`${styles.corner} ${styles.topRight}`}></div>
                <div className={`${styles.corner} ${styles.bottomLeft}`}></div>
                <div className={`${styles.corner} ${styles.bottomRight}`}></div>

                <div className={styles.cardContent}>
                  <div className={styles.section}>
                    <p className={styles.certificateLabel}>
                      Certificate of Completion
                    </p>
                    <h2 className={styles.courseTitle}>
                      {courseDetails?.title}
                    </h2>
                  </div>

                  <div className={styles.section}>
                    <p className={styles.presentedToText}>
                      This certificate is proudly presented to
                    </p>
                    <p className={styles.studentName}>{courseDetails.userName}</p>
                    <p className={styles.courseNote}>
                      For successfully completing the course and demonstrating
                      proficiency in the subject matter
                    </p>
                  </div>

                  <div className={styles.courseDetails}>
                    <div>
                      <p className={styles.detailLabel}>Completion Date</p>
                      <p className={styles.detailValue}>{courseDetails.completedOn}</p>
                    </div>
                    <div>
                      <p className={styles.detailLabel}>Course Duration</p>
                      <p className={styles.detailValue}>6 hours</p>
                    </div>
                    <div>
                      <p className={styles.detailLabel}>Certificate ID</p>
                      <p className={styles.detailValue}>ZVL-J34YTG5V6</p>
                    </div>
                  </div>

                  <div className={styles.signatures}>
                    <div>
                      <div className={styles.signatureLine}></div>
                      <p className={styles.signatureName}>Michael Chen</p>
                      <p className={styles.signatureRole}>Course Instructor</p>
                    </div>
                    <div>
                      <div className={styles.signatureLine}></div>
                      <p className={styles.signatureName}>Zevlo Learning</p>
                      <p className={styles.signatureRole}>
                        Authorized Signature
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* ACTION BUTTONS */}
              <div className={styles.actions}>
                <button
                  className={styles.actionBtn}
                  onClick={handleSaveCertificate }
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 15V3"></path>
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                    <path d="m7 10 5 5 5-5"></path>
                  </svg>
                Download Certificate
                </button>

                <button className={styles.actionBtn}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="18" cy="5" r="3"></circle>
                    <circle cx="6" cy="12" r="3"></circle>
                    <circle cx="18" cy="19" r="3"></circle>
                    <line x1="8.59" x2="15.42" y1="13.51" y2="17.49"></line>
                    <line x1="15.41" x2="8.59" y1="6.51" y2="10.49"></line>
                  </svg>
                  Share Certificate
                </button>
              </div>
            </div>

            <X
              size={20}
              onClick={onClose}
              className={styles.closeBtnCertificate}
            />
          </div>
        )}
      </div>
    );
  }
}
