import React, { useEffect, useState } from "react";
import styles from "./EmployeeCourse.module.css";
import { FiSearch, FiBookmark, FiBookOpen } from "react-icons/fi";
import { FaBookmark } from "react-icons/fa";
import { Clock } from "lucide-react";
import { LuBookOpen } from "react-icons/lu";
import CustomSelect from "../../Components/CustomSelect/CustomSelect";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";
import { getDecryptedItem } from "../../utils/secureStorage";
import Loader from "../../pages/Loader/Loader";
import toast from "react-hot-toast";
import useDebounce from "../../utils/debounce";
import SimpleLoader from "../../pages/Loader/SimpleLoader/SimpleLoader";

export default function EmployeeCourse() {
  const navigate = useNavigate();
  const userId = getDecryptedItem("user");
  const [loading, setLoading] = useState(false);

  const [activeTab, setActiveTab] = useState("all");
  const [courses, setCourses] = useState([]);



  const [search, setSearch] = useState("");
  const debounsSearch = useDebounce(search, 500)
  const [categoryOptions, setCategoryOptions] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(""); // for category dropdown
  const [selectedStatus, setSelectedStatus] = useState(""); // for status dropdown

  const statusOptions = [
    { label: "Most Popular", value: "most popular" },
    { label: "Recentaly Added", value: "recently added" },
  ];

  const handleBookmark = async (courseId) => {
    try {
      const payload = {
        userId,
        courseId,
      };
      await axiosInstance.post("/user-course/toggle-bookmark", payload);
      toast.success("Bookmark Updated")
      getData();
    } catch (error) {
      toast.error(error.response.data.message);
    }
  };

  const getCategories = async () => {
    try {
      const response = await axiosInstance.get("/categories/getCategories");
      const data = response.data.data || [];

      const mappedOptions = data.map((cat) => ({
        label: cat.title,
        value: cat._id,
      }));

      setCategoryOptions([{ label: "All Categories", value: "" }, ...mappedOptions]);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  useEffect(() => {
    getCategories();
  }, []);

  async function getData() {
    const params = {
      userId,
      search: debounsSearch,
      status: selectedStatus,
      categoryId: selectedCategory,
      ...(activeTab === "bookmarked" ? { isBookmarked: true } : {}),
    };

    try {
      setLoading(true);
      const response = await axiosInstance.get(`/user-course/employee/list`, { params });
      const data = response.data.data || [];

      setCourses(data);
    } catch (e) {
      console.log(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    getData();
  }, [debounsSearch, selectedCategory, selectedStatus, activeTab]);

  return (
    <>
      <div className={styles.searchContainer}>
        <div className={styles.searchWrapper}>
          <FiSearch className={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search courses..."
            className={styles.searchInput}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <CustomSelect
          options={categoryOptions}
          selected={selectedCategory}
          setSelected={setSelectedCategory}
          placeholder="Select Category"
          padding="7px 12px"
          width="192px"
          border="1px solid #e2e8f0"
          background="#f8fafc"
        />

        <CustomSelect
          options={statusOptions}
          selected={selectedStatus}
          setSelected={setSelectedStatus}
          placeholder="Select Status"
          padding="7px 12px"
          width="192px"
          border="1px solid #e2e8f0"
          background="#f8fafc"
        />
      </div>

      <div className={styles.tabsContainer}>
        {[
          { id: "all", label: "All Courses" },
          { id: "bookmarked", label: "Bookmarked" },
          { id: "new", label: "New Releases" },
        ].map((tab) => (
          <button
            key={tab.id}
            className={`${styles.tabButton} ${activeTab === tab.id ? styles.activeTab : ""}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Course Cards Section */}
      <div className={styles.cardsGrid}>
        {courses.map((course) => {
          return (
            <div
              key={course._id}
              onClick={() => navigate(`/employee/CourseDetails/${course._id}`)}
              className={styles.card}
            >
              <div className={styles.cardHeader}>
                <div
                  className={styles.bookIcon}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleBookmark(course._id);
                  }}
                >
                  {course.isBookmarked ? (
                    <FaBookmark className={styles.bookmarkFilled} />
                  ) : (
                    <FiBookmark className={styles.bookmarkOutline} />
                  )}
                </div>

                <div className={styles.progressCircle}>
                  <svg width="40" height="40" className={styles.progressSvg}>
                    <circle cx="20" cy="20" r="18" stroke="#bebebeff" strokeWidth="3" fill="none" />
                    <circle
                      cx="20"
                      cy="20"
                      r="18"
                      stroke="#7C3AED"
                      strokeWidth="4"
                      fill="none"
                      strokeDasharray={`${(course.progress / 100) * 176} ${176 - (course.progress / 100) * 176}`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className={styles.progressText}>{course.progress}%</div>
                </div>

                {course.thumbnailUrl ? (
                  <img src={course.thumbnailUrl} alt="" className={styles.thumnailimg}  loading="lazy"/>
                ) : (
                  <LuBookOpen className={styles.courseIcon} />
                )}
              </div>

              <div className={styles.cardBody}>
                <div className={styles.badges}>
                  <div className={styles.badgeLeft}>
                    <span className={`${styles.badge} ${styles.badgePrimary}`}>{course.categoryName}</span>
                    <span className={styles.badge}>{course.levelName}</span>
                  </div>



                </div>
                <h3 className={styles.cardTitle}>{course.title}</h3>
                <p className={styles.cardDesc}>{course.description}</p>
                <div className={styles.cardFooter}>
                  <div className={styles.duration}>
                    <div className={styles.iconWrapper}>
                      <Clock className={styles.iconSvg} />
                    </div>
                    <div>
                      <strong>{course.duration}</strong>
                      <p>Duration</p>
                    </div>
                  </div>

                  <div className={styles.students}>
                    <strong className={styles.studentCount}>
                      {course?.students?.toLocaleString()}
                    </strong>
                    <p>Students</p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        {courses.length === 0 && !loading &&
          <div className="no-category-container mt-5">
            <div className="no-category-icon">
              <FiBookOpen />
            </div>
            <br />
            <h2 className="no-category-text shine">No Course Found</h2>
            <p className="no-category-subtext">
              Try adding a new Course to get started!
            </p>
          </div>}



        {loading && <div className="mt-5 pt-5"><SimpleLoader /></div>}
      </div>


    </>
  );
}



