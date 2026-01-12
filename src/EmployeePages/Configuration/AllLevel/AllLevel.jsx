import React, { useState, useEffect, useCallback } from "react";
import styles from "./AllLevel.module.css";
import { ArrowUp, ArrowDown, LucideSquarePen, Check } from "lucide-react";
import { FiPlus, FiSearch, FiTrash2 } from "react-icons/fi";
import axiosInstance from "../../../api/axiosInstance";
import toast from "react-hot-toast";
import AddLevel from "../../../PopUp/AddLevel/AddLevel";
import SimpleLoader from "../../../pages/Loader/SimpleLoader/SimpleLoader";
import Swal from "sweetalert2";

const AllLevel = () => {
  const [selectedRows, setSelectedRows] = useState([]);
  const [levels, setLevels] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [openLevel, setOpenLevel] = useState(false);
  const [editId, setEditId] = useState(null);

  const fetchLevels = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get("/level/list", {
        params: searchTerm ? { search: searchTerm.trim() } : {},
      });

      if (res.data.success && Array.isArray(res.data.data.levels)) {
        setLevels(res.data.data.levels);
      } else {
        setLevels([]);
        toast.error("Failed to fetch levels");
      }
    } catch (error) {
      console.error("Error fetching levels:", error);
      toast.error("Something went wrong while fetching levels");
    } finally {
      setLoading(false);
    }
  }, [searchTerm]);

  useEffect(() => {
    fetchLevels();
  }, [fetchLevels]);

  const toggleRow = (id) => {
    setSelectedRows((prev) =>
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]
    );
  };

  const isChecked = (id) => selectedRows.includes(id);

  const toggleSelectAll = () => {
    if (selectedRows.length === levels.length) {
      setSelectedRows([]);
    } else {
      setSelectedRows(levels.map((level) => level._id));
    }
  };

  const handleReorder = (id, direction) => {
    setLevels((prevLevels) => {
      const index = prevLevels.findIndex((lvl) => lvl._id === id);
      if (index === -1) return prevLevels;

      const newIndex = direction === "up" ? index - 1 : index + 1;
      if (newIndex < 0 || newIndex >= prevLevels.length) return prevLevels;

      const updated = [...prevLevels];
      [updated[index], updated[newIndex]] = [updated[newIndex], updated[index]];
      return updated;
    });
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleAddLevel = () => {
    setEditId(null);
    setOpenLevel(true);
  };

  const handleEdit = (id) => {
    setEditId(id);
    setOpenLevel(true);
  };

  async function DeleteLevel() {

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
        const deleteres = await axiosInstance.delete('/level/delete-multiple', {
          data: { ids: selectedRows }
        })
        toast.success("Level Delete SuccessFully")
        fetchLevels();

      } catch (error) {
        toast.error(error.response.data.message, {
          duration: 2000,
          position: 'top-center',
        })
        console.log('error: ', error);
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
            placeholder="Search levels..."
            className={styles.searchInput}
          />
        </div>

        {selectedRows.length > 0 && (
          <div className={`${styles.BtnSection} ${styles.deleteBtn}`} onClick={DeleteLevel}>
            <FiTrash2 size={16} />
            <button className={styles.createBtn}>
              Delete ({selectedRows.length})
            </button>
          </div>
        )}

        <div className={styles.BtnSection} onClick={handleAddLevel}>
          <FiPlus size={16} />
          <button className={styles.createBtn}>Add Level</button>
        </div>
      </div>

      <div className={styles.card}>
        <div className={styles.tableContainer}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>
                  <button
                    type="button"
                    onClick={toggleSelectAll}
                    className={`${styles.checkbox} ${selectedRows.length === levels.length
                      ? styles.checked
                      : ""
                      }`}
                  >
                    {selectedRows.length === levels.length && (
                      <Check size={12} strokeWidth={3} />
                    )}
                  </button>
                </th>
                <th>Order</th>
                <th>Level</th>
                <th>Description</th>
                <th>Courses</th>
                <th>Created Date</th>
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
              ) : levels.length > 0 ? (
                levels.map((level, index) => (
                  <tr key={level._id}>
                    <td>
                      <button
                        type="button"
                        onClick={() => toggleRow(level._id)}
                        className={`${styles.checkbox} ${isChecked(level._id) ? styles.checked : ""
                          }`}
                      >
                        {isChecked(level._id) && (
                          <Check size={12} strokeWidth={3} />
                        )}
                      </button>
                    </td>

                    <td>
                      <div className={styles.orderCell}>
                        <span className={styles.indexNum}>{index + 1}</span>
                        <div className={styles.arrowButtons}>
                          <button
                            onClick={() => handleReorder(level._id, "up")}
                            className={styles.arrowBtn}
                            disabled={index === 0}
                            title={
                              index === 0 ? "Can't move up" : "Move up"
                            }
                          >
                            <ArrowUp size={14} />
                          </button>
                          <button
                            onClick={() => handleReorder(level._id, "down")}
                            className={styles.arrowBtn}
                            disabled={index === levels.length - 1}
                            title={
                              index === levels.length - 1
                                ? "Can't move down"
                                : "Move down"
                            }
                          >
                            <ArrowDown size={14} />
                          </button>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span
                        className={styles.levelBadge}
                        style={{
                          backgroundColor: `${level.colorCode}`,
                          color: "white",
                        }}
                      >
                        {level.title}
                      </span>
                    </td>

                    <td className={styles.description}>
                      {level.description || "-"}
                    </td>
                    <td>
                      <span className={styles.courseBadge}>2 Courses</span>
                    </td>
                    <td className={styles.date}>
                      {new Date(level.createdAt).toISOString().split("T")[0]}
                    </td>

                    <td>
                      <div className={styles.actionBtns}>
                        <button
                          className={styles.editBtn}
                          onClick={() => handleEdit(level._id)}
                        >
                          <LucideSquarePen size={16} />
                        </button>
                        <button className={styles.deleteIcon} disabled>
                          <FiTrash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className={styles.emptyRow}>
                    No levels found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {openLevel && (
        <div className={styles.overlay}>
          <div className={styles.Levelcontent}>
            <AddLevel
              id={editId}
              onClose={() => {
                setOpenLevel(false);
                setEditId(null);
                fetchLevels(); // refresh after add/update
              }}
            />
          </div>
        </div>
      )}
    </>
  );
};

export default AllLevel;
