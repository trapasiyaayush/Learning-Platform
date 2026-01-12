import React, { useState, useEffect } from "react";
import styles from "./AddLevel.module.css";
import { X } from "lucide-react";
import axiosInstance from "../../api/axiosInstance";
import toast from "react-hot-toast";

const AddLevel = ({ id, onClose, onAdd }) => {
  const [levelName, setLevelName] = useState("");
  const [order, setOrder] = useState(1);
  const [description, setDescription] = useState("");
  const [color, setColor] = useState("#10B981");
  const [loading, setLoading] = useState(false);

  const isEditMode = !!id; // check if editing

  // Fetch level details if edit mode
  useEffect(() => {
    if (!isEditMode) return;

    const fetchLevelDetails = async () => {
      try {
        setLoading(true);
        const res = await axiosInstance.get(`/level/details/${id}`);
        if (res.data.success && res.data.data) {
          const data = res.data.data;
          setLevelName(data.title || "");
          setOrder(data.sequence || 1);
          setDescription(data.description || "");
          setColor(data.colorCode || "#10B981");
        } else {
          toast.error("Failed to fetch level details");
        }
      } catch (error) {
        console.error("Fetch Error:", error);
        toast.error("Error loading level details");
      } finally {
        setLoading(false);
      }
    };

    fetchLevelDetails();
  }, [id]);

  // Create or Update level
  const handleSave = async () => {
    if (!levelName.trim()) {
      toast.error("Please enter level name!");
      return;
    }

    const payload = {
      title: levelName,
      description,
      colorCode: color,
      sequence: String(order),
    };

    try {
      setLoading(true);
      let res;

      if (isEditMode) {
        res = await axiosInstance.put(`/level/update/${id}`, payload);
      } else {
        res = await axiosInstance.post("/level/create", payload);
      }

      if (res.data.success) {
        toast.success(isEditMode ? "Level updated successfully!" : "Level created successfully!");
        if (onAdd) onAdd();
        onClose();
      } else {
        toast.error("Something went wrong");
      }
    } catch (error) {
      console.error("API Error:", error);
      toast.error(error.response?.data?.message || "Failed to save level!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.dialogContainer}>
      {/* Header */}
      <div className={styles.dialogHeader}>
        <h2 className={styles.dialogTitle}>
          {isEditMode ? "Edit Level" : "Create New Level"}
        </h2>
        <p className={styles.dialogDescription}>
          {isEditMode
            ? "Update level details below"
            : "Add a new difficulty level quickly while creating your course"}
        </p>
      </div>

      {/* Form */}
      <div className={styles.formSection}>
        <div className="d-flex gap-3">
          <div className={styles.fieldGroup}>
            <label htmlFor="quick-lvl-name" className={styles.label}>
              Level Name *
            </label>
            <input
              id="quick-lvl-name"
              type="text"
              placeholder="e.g., Expert"
              value={levelName}
              onChange={(e) => setLevelName(e.target.value)}
              className={styles.input}
            />
          </div>

          <div className={styles.fieldGroup}>
            <label htmlFor="lvl-order" className={styles.label}>
              Order/Sequence *
            </label>
            <input
              id="lvl-order"
              type="number"
              min="1"
              value={order}
              onChange={(e) => setOrder(e.target.value)}
              className={styles.input}
            />
          </div>
        </div>

        {/* Description */}
        <div className={styles.fieldGroup}>
          <label htmlFor="lvl-desc" className={styles.label}>
            Description
          </label>
          <textarea
            id="lvl-desc"
            className={styles.textarea}
            rows="3"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe this level..."
          ></textarea>
        </div>

        {/* Color Picker */}
        <div className={styles.fieldGroup}>
          <label htmlFor="quick-lvl-color" className={styles.label}>
            Color
          </label>
          <div className={styles.colorRow}>
            <input
              id="quick-lvl-color"
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className={styles.colorPicker}
            />
            <input
              type="text"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              placeholder="#10B981"
              className={`${styles.input} ${styles.colorInput}`}
            />
          </div>
        </div>

        {/* Preview */}
        <div className={styles.previewBox}>
          <p className={styles.previewLabel}>Preview:</p>
          <div
            className={styles.previewTag}
            style={{ backgroundColor: color }}
          >
            {levelName || "Level Name"}
          </div>
          <p style={{ color: "#6a7282", fontSize: "12px", marginTop: "4px" }}>{description || "Description"}</p>
        </div>
      </div>

      {/* Footer */}
      <div className={styles.dialogFooter}>
        <button className={styles.cancelBtn} onClick={onClose}>
          Cancel
        </button>
        <button
          className={styles.addBtn}
          onClick={handleSave}
          disabled={loading}
        >
          {loading
            ? isEditMode
              ? "Updating..."
              : "Adding..."
            : isEditMode
              ? "Update Level"
              : "Create Level"}
        </button>
      </div>

      {/* Close Icon */}
      <button className={styles.closeBtn} onClick={onClose}>
        <X />
      </button>
    </div >
  );
};

export default AddLevel;
