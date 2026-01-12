import React, { useEffect, useState } from "react";
import styles from "./Content.module.css";
import {
  FiBookOpen,
  FiCopy,
  FiEdit,
  FiPlus,
  FiSearch,
  FiUsers,
} from "react-icons/fi";
import { LuBookOpen, LuTrash2 } from "react-icons/lu";
import { IoEllipsisVerticalSharp, IoFastFood } from "react-icons/io5";
import { HiOutlineEye } from "react-icons/hi2";
import { useNavigate } from "react-router-dom";
import CustomSelect from "../../Components/CustomSelect/CustomSelect";
import axiosInstance from "../../api/axiosInstance";
import toast from "react-hot-toast";
import { Settings } from "lucide-react";
import Loader from "../Loader/Loader";
import SimpleLoader from "../Loader/SimpleLoader/SimpleLoader";
import debounce from "../../utils/debounce";
import useDebounce from "../../utils/debounce";
import CourseDetail from "./CourseDetail/CourseDetail";
import Swal from "sweetalert2";

export default function Content() {
  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  console.log('selectedStatus: ', selectedStatus);
  const [data, setData] = useState([]);
  const [view, setView] = useState("grid");
  const [courses, setCourses] = useState([]);
  console.log('courses: ', courses);
  const [search, setSearch] = useState("")
  const [categoryOptions, setCategoryOptions] = useState([]);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false)
  const debouncedSearch = useDebounce(search, 500);

  const fetchCategories = async () => {
    setLoading(true)
    try {
      const res = await axiosInstance.get("/categories/getCategories");
      if (res.data?.success && Array.isArray(res.data.data)) {
        const formatted = [
          { label: "All Categories", value: "" },
          ...res.data.data.map((cat) => ({
            label: cat.title,
            value: cat._id,
          })),

        ];
        setCategoryOptions(formatted);
      } else {
        toast.error("Failed to load categories!");
      }
    } catch (error) {
      console.error(" Error fetching categories:", error);
      toast.error("Error fetching categories!");
    }
    finally {
      setLoading(false)
    }
  };

  const fetchCourses = async (categoryId = "") => {
    setLoading(true)
    try {
      const url = categoryId
        ? `/course/list?categoryId=${categoryId}`
        : "/course/list";
      const res = await axiosInstance.get(url, {
        params: { search: debouncedSearch , status : selectedStatus}
      });

      if (res.data?.success && res.data?.data) {
        const { summary, courses } = res.data.data;

        const info = [
          {
            id: 1,
            icon: <LuBookOpen strokeWidth={2.1} />,
            title: "Total Courses",
            count: summary.totalCourses,
            iconBg: "#eff6ff",
            iconColor: "#155dfc",
          },
          {
            id: 2,
            icon: <LuBookOpen strokeWidth={2.1} />,
            title: "Published",
            count: summary.published,
            iconBg: "#f0fdf4",
            iconColor: "#00a63e",
          },
          {
            id: 3,
            icon: <LuBookOpen strokeWidth={2.1} />,
            title: "Drafts",
            count: summary.drafts,
            iconBg: "#fff7ed",
            iconColor: "#f54a00",
          },
          {
            id: 4,
            icon: <FiUsers strokeWidth={2} />,
            title: "Total Enrollment",
            count: 1248,
            iconBg: "#faf5ff",
            iconColor: "#9810fa",
          },
        ];

        setData(info);
        setCourses(courses);
      } else {
        toast.error("Failed to fetch course list!");
      }
    } catch (error) {
      console.error("Error fetching courses:", error);
      toast.error("Error fetching course list!");
    } finally {
      setLoading(false)
    }
  };

  // Initial Load
  useEffect(() => {
    fetchCategories();
    fetchCourses();
  }, []);


  useEffect(() => {
    fetchCourses(selectedCategory);
  }, [selectedCategory, debouncedSearch , selectedStatus]);

  const statusOptions = [
    { label: "All Status", value: "" },
    { label: "Published", value: "published" },
    { label: "Draft", value: "draft" },
  ];
  async function deleteCourse(id) {
    const result = await Swal.fire({
      title: `Do you want to delete`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Delete It!",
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
    if (result.isConfirmed) {
      setLoading(true)


      try {
        const deletedcours = await axiosInstance.delete(`/course/delete/${id}`)
        fetchCourses();
        toast.success("Course Deleted SuccessFully")
      } catch (error) {
        console.log('error: ', error);
        toast.error("Course Deleted Failed")
      } finally {
        setLoading(false)
      }
    }
  }
  return (
    <div className={styles.container}>

      <div className={styles.header}>
        <div>
          {/* <h2 className={styles.title}>Content Management</h2>
          <p className={styles.subtitle}>
            Manage all courses and learning materials
          </p> */}
        </div>

        <div className={styles.btnGroup}>
          <div
            className={styles.createcontentBtn}
            onClick={() => navigate("/Configuration")}
          >
            <Settings size={16} />
            <button className={styles.createcontent}>Course Configuration</button>
          </div>

          <div
            className={styles.BtnSection}
            onClick={() => navigate("/create-course")}
          >
            <FiPlus size={18} />
            <button className={styles.createBtn}>Create New Course</button>
          </div>
        </div>
      </div>


      <div className={styles.cardWrapper}>
        {data.map((v, i) => (
          <div className={styles.card} key={i}>
            <div
              className={styles.iconBox}
              style={{
                backgroundColor: v.iconBg,
                color: v.iconColor,
              }}
            >
              {v.icon}
            </div>
            <div>
              <p className={styles.cardTitle}>{v.title}</p>
              <h3 className={styles.cardValue}>{v.count}</h3>
            </div>
          </div>
        ))}
      </div>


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
          width="200px"
          border="1px solid #e5e7eb"
          background="#f9fafb"
        />

        <CustomSelect
          options={statusOptions}
          selected={selectedStatus}
          setSelected={setSelectedStatus}
          placeholder="Select Status"
          padding="7px 12px"
          width="200px"
          border="1px solid #e5e7eb"
          background="#f9fafb"
        />
      </div>


      <div className={styles.toggleWrapper}>
        <button
          className={`${styles.toggleBtn} ${view === "grid" ? styles.active : ""
            }`}
          onClick={() => setView("grid")}
        >
          Grid View
        </button>
        <button
          className={`${styles.toggleBtn} ${view === "list" ? styles.active : ""
            }`}
          onClick={() => setView("list")}
        >
          List View
        </button>
      </div>

      {view === "grid" && (
        <div className={styles.cardGrid}>
          {courses.map((c, i) => (
            <div className={styles.cards} key={i}>
              <div className={styles.cardHeader}>
                {
                  c.thumbnailUrl !== ""  && <img src={c.thumbnailUrl} alt="" className={styles.thumnailimg}  loading="lazy"/>

                }
                {!c.thumbnailUrl && <div className={styles.BookiconBox}>
                  <LuBookOpen />
                </div>}
                <span
                  className={`${styles.badge} ${c.status.toLowerCase() === "published"
                    ? styles.published
                    : styles.draft
                    }`}
                >
                  {c.status}
                </span>
              </div>

              <div className={styles.cardBody}>
                <h4>{c.title}</h4>
                <p>{c.description}</p>
                <div className={styles.stats}>
                  <span>{c.studentsCount} students</span>
                  <span>{c.duration}</span>
                </div>
                <div className={styles.actions}>
                  <button className={styles.editBtn} onClick={() => navigate(`/edit-course/${c._id}`)}>
                    <FiEdit size={15} style={{ marginRight: "4px" }} /> Edit
                  </button>
                  <button className={styles.editBtn} onClick={() =>deleteCourse(c._id)}>
                    <LuTrash2 size={15} style={{ marginRight: "4px" }} /> Delete
                  </button>
                  <button className={styles.moreBtn}>
                    <IoEllipsisVerticalSharp />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {courses.length === 0 && !loading &&
            <div className="no-category-container mt-3">
              <div className="no-category-icon">
                <FiBookOpen />
              </div>
              <br />
              <h2 className="no-category-text shine ">No Course Found</h2>
              <p className="no-category-subtext">
                Try adding a new Course to get started!
              </p>
            </div>}
          {loading && <SimpleLoader />}
        </div>
      )}

      {view === "list" && (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Course</th>
                <th>Category</th>
                <th>Status</th>
                <th>Students</th>
                <th>Duration</th>
                <th>Last Updated</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className={`${styles.loaderCell} pt-3`}>
                    <SimpleLoader />
                  </td>
                </tr>
              ) : courses.length > 0 ? (
                courses.map((c, i) => (
                  <tr key={i}>
                    <td>{c.title}</td>
                    <td>{c.categoryName}</td>
                    <td>
                      <span
                        className={`${styles.statusTag} ${c.status.toLowerCase() === "published"
                          ? styles.published
                          : styles.draft
                          }`}
                      >
                        {c.status}
                      </span>
                    </td>
                    <td>{c.instructorName}</td>
                    <td>{c.duration}</td>
                    <td>{new Date(c.createdAt).toLocaleDateString()}</td>
                    <td style={{ cursor: "pointer" }}>
                      <HiOutlineEye className={`${styles.actionIcons} ms-0`} strokeWidth={2} onClick={() => { setSelectedId(c._id); setOpen(true); }} />
                      <FiEdit
                        className={styles.actionIcons}
                        onClick={() => navigate(`/edit-course/${c._id}`)}
                      />
                      <FiCopy className={styles.actionIcons} />
                      <LuTrash2
                        className={styles.deleteIcon}
                        onClick={() => deleteCourse(c._id)}
                      />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" style={{ textAlign: "center", fontWeight: "500", padding: "40px" }}>
                    No Courses Found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {open && (
        <CourseDetail id={selectedId} onClose={() => setOpen(false)} />
      )}

    </div>
  );
}
