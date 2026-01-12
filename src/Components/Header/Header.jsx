import React, { useEffect, useRef, useState } from "react";
import { matchPath, useLocation, useNavigate } from "react-router-dom";
import { FiSearch, FiSettings, FiMessageSquare } from "react-icons/fi";
import styles from "./Header.module.css";
import { LuSettings } from "react-icons/lu";
import { getDecryptedItem } from "../../utils/secureStorage";
import EmployeeSetting from "../../EmployeePages/EmployeeSetting/EmployeeSetting";
import SearchPage from "../SearchPage/SearchPage";
import { useDispatch, useSelector } from "react-redux";
import { clearHeaderTitle } from "../../Store/uiSlice";

export default function Header() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [openSearch, setOpenSearch] = useState(false)
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();
  const role = getDecryptedItem("role");
  const dispatch = useDispatch();

  const handleToggle = () => setIsOpen((prev) => !prev);

  //for the profile dropdown
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);


  //for open search popup
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (role === "employee") {
        if ((e.ctrlKey || e.metaKey) && e.key === "k") {
          e.preventDefault();
          setOpenSearch(true);
        }
      }

      if (e.key === "Escape") {
        setOpenSearch(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Map each route to title + subtitle
  const pageDetails = {
    "/": {
      title: "Dashboard Overview",
      subtitle: "Monitor platform performance and team progress",
    },
    "/content": {
      title: "Content Management",
      subtitle: "Organize and update course materials",
    },
    "/create-course": {
      title: "Create New Course",
      subtitle: "Build engaging learning experiences",
    },
    "/analytics": {
      title: "Analytics & Reports",
      subtitle: "Gain insights into learning patterns",
    },
    "/users": {
      title: "User Management",
      subtitle: "Manage team members and permissions",
    },
    "/Configuration": {
      title: "Course Configuration",
      subtitle: "Manage categories and levels for course organization",
    }
  };

  // Find matching page or fallback
  const employeePages = {
    "/employee": {
      title: "Rasik Kanzariya",
      subtitle: "Ready to continue your learning journey?",
    },
    "/employee/course": {
      title: "Courses",
      subtitle: "Explore courses, unlock your potential, and earn certificates",
    },
    "/employee/LearningPath": {
      title: "Learning Path",
      subtitle: "Track your progress and continue learning",
    },
    "/employee/Certificates": {
      title: "Certificates",
      subtitle: "View your earned certificates",
    },
    "/employee/team": {
      title: "Team",
      subtitle: "Connect with your team members",
    },
  };


  const activePages = role === "employee" ? employeePages : pageDetails;

  const handleChatClick = () => {
    navigate('/Adminmessage');
  };

  const pathname = location.pathname;
  let currentPage = activePages[pathname] ?? null;

  if (!currentPage) {
    const matchedKey = Object.keys(activePages).find((pattern) =>
      matchPath({ path: pattern, end: true, caseSensitive: false }, pathname)
    );
    if (matchedKey) currentPage = activePages[matchedKey];
  }

  if (!currentPage) {
    currentPage = { title: "", subtitle: "" };
  }

  const headerTitleFromStore = useSelector((state) => state.ui.headerTitle);
  const headerSubtitleFromStore = useSelector((state) => state.ui.headerSubtitle);

  // CLEAR redux header on route change when it's not a page that should keep it
  useEffect(() => {
    // If a redux-set header exists but current route is not a "detail" route, clear it.
    // Define which route patterns should preserve the redux header (e.g. CourseDetails, Video)
    const preservePatterns = ["/employee/CourseDetails/:id", "/employee/Video", "/employee/video"];
    const shouldPreserve = preservePatterns.some((pattern) =>
      matchPath({ path: pattern, end: false, caseSensitive: false }, pathname)
    );

    if (headerTitleFromStore && !shouldPreserve) {
      // You left a detail page so clear the dynamic header so mapping shows
      dispatch(clearHeaderTitle());
    }
  }, [pathname, headerTitleFromStore, dispatch]);


  const titleToShow = headerTitleFromStore ?? currentPage.title;
  const subtitleToShow = headerSubtitleFromStore ?? currentPage.subtitle;

  return (
    <>
      <header className={styles.header}>
        <div className={styles.left}>
          <h2 className={role === "employee" ? styles.empTitle : styles.title}>{titleToShow}</h2>
          <p className={styles.subtitle}>{subtitleToShow}</p>
        </div>

        <div className={styles.right}>

          <div className={styles.tooltipWrapper}>
            <FiSearch className={styles.icon} onClick={() => { if (role === "employee") return setOpenSearch(true) }} />
            <span className={styles.tooltip}>Search</span>
          </div>


          <LuSettings
            className={styles.icon}
            onClick={() => { if (role === "employee") return setIsSettingsOpen(true) }}
          />

          {role === "manager" && (
            <FiMessageSquare className={styles.icon}
              onClick={handleChatClick} />
          )}
          <div className={styles.profileWrapper} ref={menuRef}>


            {isOpen && (
              <div className={styles.dropdown}>
                <ul className={styles.dropdownMenu}>
                  <li>Profile</li>
                  <li>Settings</li>
                  <hr className={styles.separator} />
                  <li>Logout</li>
                </ul>
              </div>
            )}


            <div className={styles.profile} onClick={handleToggle}>
              <div className={styles.avatar}>{role === "employee" ? "RK" : "AS"}</div>
              <div className={styles.info}>
                <span className={styles.role}>{role === "employee" ? "Employee" : "Manager"}</span>
                <span className={styles.name}>{role === "employee" ? "Rasik Kanzariya" : "Admin Smith"}</span>
              </div>
            </div>
          </div>

        </div>
      </header>

      {isSettingsOpen && (
        <EmployeeSetting onClose={() => setIsSettingsOpen(false)} />
      )}

      {openSearch && (
        <SearchPage onClose={() => setOpenSearch(false)} />
      )}
    </>
  );
}
