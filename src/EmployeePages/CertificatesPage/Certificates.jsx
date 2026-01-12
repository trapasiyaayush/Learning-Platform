import React, { useState, useEffect } from "react";
import styles from "./Certificates.module.css";
import {
  Download,
  LayoutGrid,
  List,
  Share2,
} from "lucide-react";
import { LuAward } from "react-icons/lu";
import { GoCalendar } from "react-icons/go";
import { IoShareSocialOutline } from "react-icons/io5";
import { FiBookOpen, FiDownload } from "react-icons/fi";
import { MdOutlineCalendarToday } from "react-icons/md";
import axiosInstance from "../../api/axiosInstance";
import { getDecryptedItem } from "../../utils/secureStorage";

export default function Certificates() {
  const [viewMode, setViewMode] = useState("card");
  const [certificates, setCertificates] = useState([]);
  const [loading, setloading] = useState(false)


  useEffect(() => {
    const fetchCertificates = async () => {
      setloading(true)
      try {
        const storedUser = getDecryptedItem("user");
        const userId = storedUser;
        if (!userId) {
          setCertificates(fallback);
          return;
        }

        const res = await axiosInstance.get(`/certificate/list/${userId}`);

        if (res?.data?.success) {
          const formatted = res.data.data.map((item, index) => ({
            id: index + 1,
            title: item.courseTitle,
            instructor: item.instructor,
            completedOn: item.completedOn,
            certificateId: item.certificateId,
            status: "Verified",
            thumbnailUrl: item.thumbnailUrl,
            certificateUrl :item.certificateUrl
          }));

          setCertificates(formatted);
        }
      } catch (error) {
        console.log("Certificate API Error:", error);
        setCertificates(fallback);
      } finally {
        setloading(false)
      }
    };

    fetchCertificates();
  }, []);
// Single certificate download
const handleDownload = (url, title) => {
  if (!url) return;
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `${title}.pdf`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// Download all certificates
const handleDownloadAll = () => {
  certificates.forEach((cert) => {
    if (cert.certificateUrl) {
      const link = document.createElement("a");
      link.href = cert.certificateUrl;
      link.setAttribute("download", `${cert.title}.pdf`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  });
};

  return (
    <>
      <div className={styles.myBackground}>
        <div className={styles.spaceY6}>
          {/* Header */}
          <div className={styles.container}>
            <div>
              <h2 className={styles.title}>My Certificates</h2>
              <p className={styles.subtitle}>
                You have earned {certificates.length} certificates
              </p>
            </div>

            {/* Button Section */}
            <div className={styles.actions}>
              <div className={styles.viewToggle}>
                <button
                  className={`${styles.btn} ${viewMode === "card" ? styles.activeBtn : ""
                    }`}
                  onClick={() => setViewMode("card")}
                >
                  <LayoutGrid className={styles.icon} />
                  Card View
                </button>
                <button
                  className={`${styles.btn} ${viewMode === "list" ? styles.activeBtn : ""
                    }`}
                  onClick={() => setViewMode("list")}
                >
                  <List className={styles.icon} />
                  List View
                </button>
              </div>

              <button className={styles.downloadBtn}>
                <Download className={styles.icon} />
                Download All
              </button>
            </div>
          </div>

          {/* Certificate Section */}
          <div
            className={
              viewMode === "card"
                ? styles.cardViewContainer
                : styles.listViewContainer
            }
          >
            {certificates.map((cert) =>
              viewMode === "card" ? (
                <div key={cert.id} className={styles.card}>
                  <div className={styles.cardHeader}>
                    <span className={styles.verified1}>{cert.status}</span>
                    <h3 className={styles.cardTitle}>
                      Certificate of Completion
                    </h3>
                    <p className={styles.cardSub}>Zevlo Corporate Learning</p>
                  </div>

                  <div className={styles.cardBody}>
                    <p className={`${styles.certText} text-center`}>
                      This certifies that you have successfully completed
                    </p>
                    <h4 className={`${styles.courseTitle} text-center`}>
                      {cert.title}
                    </h4>
                    <p className={`${styles.instructor} text-center`}>
                      Instructed by <strong>{cert.instructor}</strong>
                    </p>

                    <div className={styles.metaRow}>
                      <div className={`${styles.metaBox} ${styles.purpleBox}`}>
                        <div className={styles.metaIcon}>
                          <MdOutlineCalendarToday color="#532076" />
                        </div>
                        <div className={styles.metaText}>
                          <p className={styles.metaLabel}>Completed On</p>
                          <p className={styles.metaValue}>
                            {cert.completedOn}
                          </p>
                        </div>
                      </div>

                      <div className={`${styles.metaBox} ${styles.blueBox}`}>
                        <div className={styles.metaIcon}>
                          <LuAward
                            size={16}
                            color="rgba(8, 144, 178, 1)"
                          />
                        </div>
                        <div className={styles.metaText}>
                          <p className={styles.metaLabel}>Certificate ID</p>
                          <p className={styles.metaValue}>{cert.certificateId}</p>
                        </div>
                      </div>
                    </div>

                    <div className={styles.actionButtons}>
                      <div className={styles.downloadBtn1}>
                        <div className={styles.btnInner}>
                          <div className={styles.btnLeft}>
                            <div className={styles.iconWrapper}>
                              <FiDownload color="white" />
                            </div>
                            <p
                              className={`${styles.btnText} ${styles.desktopText}`}
                            >
                              Download PDF
                            </p>
                            <p
                              className={`${styles.btnText} ${styles.mobileText}`}
                            >
                              PDF
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className={styles.shareBtn}>
                        <div className={styles.borderOverlay}></div>
                        <div className={styles.btnInner}>
                          <div className={`${styles.iconWrapper} p-0`}>
                            <IoShareSocialOutline />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div key={cert.id} className={styles.listCard}>
                  <div className={styles.listLeft}>
                    <div className={styles.iconBox}>
                      <LuAward size={38} />
                    </div>
                    <div>
                      <span className={styles.verified}>{cert.status}</span>
                      <h4 className={styles.courseTitle}>{cert.title}</h4>
                      <p className={styles.instructor}>
                        Instructed by {cert.instructor}
                      </p>

                      <div className={styles.metaRow1}>
                        <div className={styles.completedDate}>
                          <div className={styles.iconWrapper}>
                            <GoCalendar size={16} className={styles.calendarIcon} />
                          </div>
                          <div className={styles.dateInfo}>
                            <p className={styles.dateLabel}>Completed On</p>
                            <p className={styles.dateValue}>{cert.completedOn}</p>
                          </div>
                        </div>

                        <div className={styles.completedDate}>
                          <div className={styles.iconWrapper}>
                            <LuAward size={16} className={styles.calendarIcon} />
                          </div>
                          <div className={styles.dateInfo}>
                            <p className={styles.dateLabel}>Certificate ID</p>
                            <p className={styles.dateValue}>
                              {cert.certificateId}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className={styles.listActions}>
                    <button className={styles.downloadPdf}>
                      <Download size={16} /> Download PDF
                    </button>
                    <button className={styles.shareBtn}>
                      <Share2 size={16} /> Share
                    </button>
                  </div>
                </div>
              )
            )}
          </div>
          {certificates.length === 0 && !loading &&
            <div className="no-category-container">
              <div className="no-category-icon">
                <FiBookOpen />
              </div>
              <br />
              <h2 className="no-category-text shine">No Certificate Found</h2>
              <p className="no-category-subtext">
                No certificate yet. Complete a course to get one!
              </p>
            </div>}
        </div>
      </div>
    </>
  );
}
