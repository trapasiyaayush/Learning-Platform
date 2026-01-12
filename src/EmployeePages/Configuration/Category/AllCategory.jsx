import React, { useState, useEffect } from "react";
import styles from "./AllCategory.module.css";
import { FiSearch, FiPlus, FiTrash2 } from "react-icons/fi";
import * as Icons from "lucide-react";
import { Check, LucideSquarePen } from "lucide-react";
import CustomSelect from "../../../Components/CustomSelect/CustomSelect";
import axiosInstance from "../../../api/axiosInstance";
import toast from "react-hot-toast";
import AddCategory from "../../../PopUp/AddCategory/AddCategory";
import SimpleLoader from "../../../pages/Loader/SimpleLoader/SimpleLoader";
import Swal from "sweetalert2";

const AllCategory = () => {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedRows, setSelectedRows] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [openCategory, setOpenCategory] = useState(false);
  const [editId, setEditId] = useState(null);

  const categoryOptions = [
    { label: "All Status", value: "all" },
    { label: "Active", value: "active" },
    { label: "Inactive", value: "inactive" },
  ];

  const fetchCategories = async () => {
    try {
      setLoading(true);
      let isActiveParam = undefined;
      if (selectedCategory === "active") isActiveParam = true;
      else if (selectedCategory === "inactive") isActiveParam = false;

      const params = {
        page,
        limit,
        search: searchTerm.trim() || undefined,
        isActive: isActiveParam,
      };
      const res = await axiosInstance.get("/categories/getAll", { params });

      if (res.data.success) {
        const { categories = [], totalCount = 0 } = res.data.data;
        setCategories(categories);
        setTotalCount(totalCount);
      } else toast.error("Failed to fetch categories");
    } catch (error) {
      console.error("Error fetching categories:", error);
      toast.error("Something went wrong while fetching categories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [selectedCategory, searchTerm, page]);

  const toggleRow = (id) =>
    setSelectedRows((prev) =>
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]
    );

  const isChecked = (id) => selectedRows.includes(id);

  const toggleSelectAll = () =>
    setSelectedRows(
      selectedRows.length === categories.length
        ? []
        : categories.map((item) => item._id)
    );

  const truncateText = (text, maxLength = 60) =>
    text?.length > maxLength ? text.slice(0, maxLength) + "..." : text;

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setPage(1);
  };

  const handleEdit = (id) => {
    setEditId(id);
    setOpenCategory(true);
  };

  const handleAdd = () => {
    setEditId(null);
    setOpenCategory(true);
  };
  async function DeleteCategory() {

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
      try {
        const deleteres = await axiosInstance.delete(
          "/categories/delete-multiple",
          {
            data: { ids: selectedRows },
          }
        );
        toast.success("Category Delete SuccessFully");

        fetchCategories();
      } catch (error) {
        toast.error(error.response.data.message, {
          duration: 3000,
          position: "top-center",
        });
        console.log("error: ", error);
      }
    }
  }
  return (
    <>
      <div className={styles.searchContainer}>
        <div className={styles.searchWrapper}>
          <FiSearch className={styles.searchIcon} />
          <input
            type="text"
            value={searchTerm}
            onChange={handleSearchChange}
            placeholder="Search category..."
            className={styles.searchInput}
          />
        </div>

        <CustomSelect
          options={categoryOptions}
          selected={selectedCategory}
          setSelected={(val) => {
            setSelectedCategory(val);
            setPage(1);
          }}
          placeholder="All Status"
          padding="7px 12px"
          width="180px"
          border="1px solid #e5e7eb"
          background="#f9fafb"
        />

        {selectedRows.length > 0 && (
          <div
            className={`${styles.BtnSection} ${styles.deleteBtn}`}
            onClick={DeleteCategory}
          >
            <FiTrash2 size={16} />
            <button className={styles.createBtn}>
              Delete ({selectedRows.length})
            </button>
          </div>
        )}

        <div className={styles.BtnSection} onClick={handleAdd}>
          <FiPlus size={16} />
          <button className={styles.createBtn}>Add Category</button>
        </div>
      </div>

      <div className={styles.container}>
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>
                  <button
                    type="button"
                    onClick={toggleSelectAll}
                    className={`${styles.checkbox} ${selectedRows.length === categories.length
                        ? styles.checked
                        : ""
                      }`}
                  >
                    {selectedRows.length === categories.length && (
                      <Check size={12} strokeWidth={3} />
                    )}
                  </button>
                </th>
                <th>Category</th>
                <th>Description</th>
                <th>Status</th>
                <th>Courses</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: "center" }}>
                    <div className="h-25 position-relative p-3">
                      <SimpleLoader />
                    </div>
                  </td>
                </tr>
              ) : categories.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: "center" }}>
                    No categories found.
                  </td>
                </tr>
              ) : (
                categories.map((item) => {
                  const IconComponent = Icons[item.icon] || Icons.HelpCircle;
                  return (
                    <tr key={item._id}>
                      <td>
                        <button
                          type="button"
                          onClick={() => toggleRow(item._id)}
                          className={`${styles.checkbox} ${isChecked(item._id) ? styles.checked : ""
                            }`}
                        >
                          {isChecked(item._id) && (
                            <Check size={12} strokeWidth={3} />
                          )}
                        </button>
                      </td>
                      <td>
                        <div className={styles.categoryCell}>
                          <div
                            className={styles.iconBox}
                            style={{ backgroundColor: `${item.colorCode}20` }}
                          >
                            <IconComponent
                              color={item.colorCode || "#3b82f6"}
                              size={21}
                            />
                          </div>
                          <div>
                            <p style={{ marginBottom: "0", fontSize: "14px" }}>
                              {item.title}
                            </p>
                            <div
                              className={styles.colorDot}
                              style={{ backgroundColor: item.colorCode }}
                            ></div>
                          </div>
                        </div>
                      </td>
                      <td className={styles.desc}>{truncateText(item.description)}</td>
                      <td><span className={styles.status}>{item.isActive ? "Active" : "Inactive"}</span></td>
                      <td><span className={styles.courses}>2 Courses</span></td>
                      <td className={styles.date}>  {new Date(item.createdAt).toISOString().split("T")[0]}</td>
                      <td>
                        <div className={styles.actionBtns}>
                          <button
                            className={styles.editBtn}
                            onClick={() => handleEdit(item._id)}
                          >
                            <LucideSquarePen size={16} />
                          </button>
                          <button className={styles.deleteIcon} disabled>
                            <FiTrash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {openCategory && (
          <div className={styles.overlay}>
            <div className={styles.Categorycontent}>
              <AddCategory
                id={editId}
                onClose={() => {
                  setOpenCategory(false);
                  setEditId(null);
                  fetchCategories();
                }}
              />
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default AllCategory;
