import React from "react";
import styles from "./VideoPageSidebar.module.css";
import { ChevronRight, CirclePlay, Clock, Download, FileText, Layout } from "lucide-react";
import Swal from "sweetalert2";

export default function VideoPageSidebar({ onClose, locationState }) {

  const nextLessonFromAPI = locationState?.nextLesson;
  const lesson = locationState?.lesson || {};
  const resources = lesson?.documentUrl || [];

  const progress = locationState?.progress;

  //for donload resources
  const downloadFromUrl = async (url, filename = "document.pdf") => {
    try {
      //try to fetch url from api
      const resp = await fetch(url, { mode: "cors" });
      if (!resp.ok) throw new Error("Network response was not ok");

      //convert file in blob format
      const blob = await resp.blob();
      const blobUrl = window.URL.createObjectURL(blob);  //create temparory url in browser

      //create <a> tag for download
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = filename || "document";// file name of the document
      document.body.appendChild(a);
      a.click();  //click for trigger download
      a.remove();  //remove a tag
      // window.URL.revokeObjectURL(blobUrl);

      window.open(blobUrl, "_blank");

    } catch (err) {
      // if download not possible via url then open in new tab and browser handle download
      const a = document.createElement("a");
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.open(url, "_blank");
    }
  };

  const handleResourceClick = async (res) => {

    //resource title & url from api
    const title = res?.title || "Document";
    const url = res?.url;

    if (!url) {
      Swal.fire("No URL", "This resource doesn't contain a downloadable URL.", "error");
      return;
    }

    const result = await Swal.fire({
      title: `Download "${title}"?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Download",
      cancelButtonText: "Cancel",
      reverseButtons: true,


      customClass: {
        confirmButton: "swalConfirmBtn",
        cancelButton: "swalCancelBtn",
        popup: "swalPopup",
        title: "swalTitle",
      },
      buttonsStyling: false,

    });

    // Show a loading indicator while fetching
    if (result.isConfirmed) {
      Swal.fire({
        title: "Downloading...",
        didOpen: () => {
          Swal.showLoading();
        },
        allowOutsideClick: false,
        allowEscapeKey: false,
        showConfirmButton: false,
      });

      try {
        // Attempt to download
        let filename = title;

        //Try to generate filename from URL. if url does not contain filename make name from title
        const urlObj = new URL(url);
        const pathname = urlObj.pathname;
        const nameFromPath = pathname.split("/").pop();
        if (nameFromPath) filename = nameFromPath;

        await downloadFromUrl(url, filename);
        Swal.close();
        Swal.fire("Done", "Your download should start (or opened in new tab).", "success");
      } catch (error) {
        Swal.close();
        Swal.fire("Error", "Could not download the file. Try opening it in a new tab.", "error");
      }
    }
  };

  return (
    <div className={styles.sidebar}>
      {/* --- Hide Sidebar Button --- */}
      <button className={styles.hideButton} onClick={onClose}>
        <span className={styles.hideText}>Hide Sidebar</span>
        <ChevronRight className={styles.icon} />
      </button>

      {/* --- Overall Progress --- */}
      <div className={styles.card}>
        <div className={styles.progressHeader}>
          <span className={styles.progressTitle}>Overall Progress</span>
          <span className={styles.progressValue}>{progress.percentage}%</span>
        </div>
        <div className={styles.progressBar}>
          <div
            className={styles.progressFill}
            style={{ width: `${progress.percentage}%` }}
          ></div>
        </div>
        <p className={styles.lessonInfo}>
          {progress.label}
        </p>
      </div>

      {/* --- Up Next --- */}
      <div className={styles.ResourcesNextCard}>
        <div className={styles.cardHeader}>
          <CirclePlay className={styles.purpleIcon} />
          <p className={styles.cardTitle}>Up Next</p>
        </div>
        <div className={styles.cardBody}>
          {nextLessonFromAPI ? (
            <div className={styles.lessonItem}>
              <div className={styles.lessonIconWrapper}>
                <svg
                  className={styles.lessonIcon}
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path
                    d="M9.57493 20.8374L18.506 15.6184C20.794 14.2814 20.794 11.0518 18.506 9.71489L9.57493 4.49582C7.21915 3.11928 4.22201 4.77195 4.22201 7.44769V17.8857C4.22201 20.5614 7.21915 22.2141 9.57493 20.8374Z"
                    stroke="#63268D"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={styles.playStroke}
                  />
                </svg>
              </div>
              <div className={styles.lessonInfoWrapper}>
                <p className={styles.lessonTitle}>{nextLessonFromAPI.lessonTitle}</p>
                <div className={styles.lessonMeta}>
                  <Clock className={styles.clockIcon} />
                  <span className={styles.lessonDuration}>
                    {nextLessonFromAPI.duration}
                  </span>
                </div>
              </div>
            </div>
          ) : (<p className={styles.noData}>No upcoming lessons available</p>)}
        </div>
      </div>

      {/* --- Resources --- */}
      <div className={styles.ResourcesNextCard}>
        <div className={styles.cardHeader}>
          <Download className={styles.purpleIcon} />
          <p className={styles.cardTitle}>Resources</p>
        </div>
        <div className={styles.resources}>
          {resources.length > 0 ? (
            resources.map((res, index) => (
              <button key={index} className={styles.resourceBtn} onClick={() => handleResourceClick(res)}>
                <div className={styles.resourceIconWrapper}>
                  <FileText className={styles.resourceIcon} />
                </div>
                <span className={styles.resourceText}>
                  {res.title}
                </span>
              </button>
            ))
          ) : (
            <p className={styles.noData}>No resources available</p>
          )}
        </div>
      </div>
    </div>
  );
}