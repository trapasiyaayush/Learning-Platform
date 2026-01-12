import React, { useState } from "react";
import { ArrowLeft } from "lucide-react";
import styles from "./Configuration.module.css";
import AllCategory from "./Category/AllCategory";
import AllLevel from "./AllLevel/AllLevel";
import { useNavigate } from "react-router-dom";

export default function Configuration() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("categories");


  return (
    <div className={styles.container}>
      {/* ===== Header Section ===== */}
      <div className={styles.header}>
        <div className={styles.headerTop}>
          <button className={styles.backBtn} onClick={() => navigate("/content")}>
            <ArrowLeft size={16} className={styles.icon} />
            Back to Content
          </button>

          {/* <div>
            <h2 className={styles.title}>Course Configuration</h2>
            <p className={styles.subtitle}>
              Manage categories and levels for course organization
            </p>
          </div> */}
        </div>
      </div>

      {/* ===== Tabs Section ===== */}
      <div className={styles.tabsWrapper}>
        <div className={styles.tabsList} role="tablist">
          <button
            className={`${styles.tabBtn} ${activeTab === "categories" ? styles.active : ""
              }`}
            onClick={() => setActiveTab("categories")}
            role="tab"
          >
            Categories (4)
          </button>

          <button
            className={`${styles.tabBtn} ${activeTab === "levels" ? styles.active : ""
              }`}
            onClick={() => setActiveTab("levels")}
            role="tab"
          >
            Levels (3)
          </button>
        </div>

        {/* <div className={styles.searchContainer}>
          <div className={styles.searchWrapper}>
            <FiSearch className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search courses..."
              className={styles.searchInput}
            />
          </div>

          <CustomSelect
            options={categoryoptions}
            selected={selectedCategory}
            setSelected={setSelectedCategory}
            placeholder="Select Category"
            padding="7px 12px"
            width="200px"
            border="1px solid #e5e7eb"
            background="#f9fafb"
          />

          <div
            className={styles.BtnSection}
          // onClick={() => navigate("/create-course")}
          >
            <FiPlus size={18} />
            <button className={styles.createBtn}>Add Category</button>
          </div>

        </div> */}

        {/* <div className={styles.tabContent}> */}
        {activeTab === "categories" && (
          <AllCategory />
        )}

        {activeTab === "levels" && (
          <AllLevel />
        )}
        {/* </div> */}
      </div>
    </div>
  );
}
