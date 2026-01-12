import React, { useEffect, useState } from "react";
import styles from "./SearchPage.module.css";
import { Search, Sparkles, BookOpen, Zap, TrendingUp, ArrowRight, X } from "lucide-react";

export default function SearchPage({ onClose }) {
  const [selectedIndex, setSelectedIndex] = useState(0); //select a first index item
  const results = [
    {
      id: 1,
      title: "Advanced React Development",
      category: "development",
      duration: "8 hours",
      tag: "Recommended",
      badgeColor: "#532076",
      badgeBg: "#5320761A",
    },
    {
      id: 2,
      title: "UX Design Principles",
      category: "design",
      duration: "7 hours",
      tag: "Recommended",
      badgeColor: "#DB2777",
      badgeBg: "#FCE7F3",
    },
  ];

  const courses = [
    {
      id: 1,
      title: "Advanced React Development",
      progress: 45,
    },
    {
      id: 2,
      title: "UX Design Principles",
      progress: 65,
    },
  ];

  //combine results and courses for navigation
  const allItems = [
    ...results.map((r) => ({ ...r, type: "result" })),
    ...courses.map((c) => ({ ...c, type: "course" })),
  ];


  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % allItems.length);
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev === 0 ? allItems.length - 1 : prev - 1
        );
      }
      if (e.key === "Enter") {
        e.preventDefault();
        const selectedItem = allItems[selectedIndex];
        alert(`Selected: ${selectedItem.title}`);
      }
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedIndex, allItems, onClose]);


  return (
    <>

      <div className={styles.overlay} onClick={onClose}></div>

      <div className={styles.dialog}>
        <div className={styles.commandBox}>

          {/* Header */}
          <div className={styles.header}>
            <div className={styles.iconWrapper}>
              <Search className={styles.searchIcon} />
            </div>
            <div className={styles.inputWrapper}>
              <input
                type="text"
                placeholder="Search courses, lessons, and modules..."
                className={styles.input}
                autoComplete="off"
                autoCorrect="off"
                spellCheck="false"
              />
            </div>
            <kbd className={styles.shortcut}>
              <span>⌘</span>K
            </kbd>
            <X size={14} onClick={onClose} className={styles.closeBtn} />

          </div>

          {/* Recommended Section */}
          <div className={styles.combineSection}>
            <div className={styles.resultList}>
              <div className={styles.listHeader}>
                <Sparkles className={styles.sparkleIcon} />
                <h3 className={styles.listTitle}>Recommended for You</h3>
              </div>

              <div className={styles.items}>
                {results.map((item, index) => {
                  const isSelected = selectedIndex === index;
                  return (
                    <div key={item.id} className={`${styles.item} ${isSelected ? styles.selected : ""
                      }`}>
                      <div className={styles.itemIconBox}>
                        <BookOpen className={styles.itemIcon} />
                      </div>

                      <div className={styles.itemContent}>
                        <p className={styles.itemTitle}>{item.title}</p>
                        <div className={styles.itemMeta}>
                          <span
                            className={styles.categoryBadge}
                            style={{
                              backgroundColor: item.badgeBg,
                              color: item.badgeColor,
                              borderColor: `${item.badgeColor}33`,
                            }}
                          >
                            {item.category}
                          </span>
                          <span className={styles.itemDuration}>{item.duration}</span>
                        </div>
                      </div>

                      <span className={styles.recommendedBadge}>{item.tag}</span>
                    </div>
                  )
                })}
              </div>
            </div>

            <hr className={styles.divider} />

            {/* Continue Learning Section */}
            <div className={styles.continueSection}>
              <div className={styles.continueHeader}>
                <Zap size={14} className={styles.zapIcon} />
                <h3>Continue Learning</h3>
              </div>

              <div className={styles.courseList}>
                {courses.map((course, i) => {
                  const index = results.length + i;
                  const isSelected = selectedIndex === index;
                  return (
                    <div key={course.id} className={`${styles.courseItem} ${isSelected ? styles.selectedCourse : ""
                      }`}>
                      <div className={styles.iconBox}>
                        <TrendingUp className={styles.trendingIcon} />
                      </div>
                      <div className={styles.courseInfo}>
                        <p className={styles.courseTitle}>{course.title}</p>
                        <div className={styles.progressContainer}>
                          <div className={styles.progressBar}>
                            <div
                              className={styles.progressFill}
                              style={{ width: `${course.progress}%` }}
                            ></div>
                          </div>
                          <span className={styles.progressText}>
                            {course.progress}%
                          </span>
                        </div>
                      </div>
                      <ArrowRight className={styles.arrowIcon} />
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          <div className={styles.footer}>
            <div className={styles.footerLeft}>
              <div className={styles.keyGroup}>
                <kbd className={styles.kbdKey}>↑</kbd>
                <kbd className={styles.kbdKey}>↓</kbd>
                <span>Navigate</span>
              </div>



              <div className={styles.keyGroup}>
                <kbd className={styles.kbdKey}>↵</kbd>
                <span>Select</span>
              </div>

              <div className={styles.keyGroup}>
                <kbd className={styles.kbdKey}>esc</kbd>
                <span>Close</span>
              </div>
            </div>
            <div className={styles.footerRight}>
              <span>Powered by</span>
              <span className={styles.brandText}>Zevlo</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}