import React, { useState, useEffect } from "react";
import styles from "./AddCategory.module.css";
import {
  BookOpen,
  ChevronDown,
  Code,
  Palette,
  Briefcase,
  Users,
  GraduationCap,
  Lightbulb,
  Target,
  Star,
  Heart,
  Zap,
  Award,
  TrendingUp,
  MessageSquare,
  Activity,
  Layers,
  Grid,
  X,
  Check,
} from "lucide-react";
import axiosInstance from "../../api/axiosInstance";
import toast from "react-hot-toast";
import CustomSelect from "../../Components/CustomSelect/CustomSelect";

const iconOptions = [
  { name: "Code", icon: Code },
  { name: "Palette", icon: Palette },
  { name: "Briefcase", icon: Briefcase },
  { name: "Users", icon: Users },
  { name: "BookOpen", icon: BookOpen },
  { name: "GraduationCap", icon: GraduationCap },
  { name: "Lightbulb", icon: Lightbulb },
  { name: "Target", icon: Target },
  { name: "Star", icon: Star },
  { name: "Heart", icon: Heart },
  { name: "Zap", icon: Zap },
  { name: "Award", icon: Award },
  { name: "TrendingUp", icon: TrendingUp },
  { name: "MessageSquare", icon: MessageSquare },
  { name: "Activity", icon: Activity },
  { name: "Layers", icon: Layers },
  { name: "Grid", icon: Grid },
];

const AddCategory = ({ id, onClose, onAdd }) => {
  const baseUrl = import.meta.env.VITE_REACT_API_URL;
  const [categoryName, setCategoryName] = useState("");
  const [description, setDescription] = useState("");
  const [colorCode, setColorCode] = useState("#3B82F6");
  const [isActive, setIsActive] = useState(true);
  const [selectedIcon, setSelectedIcon] = useState(iconOptions[4]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  // existing: const [isActive, setIsActive] = useState(true/false)  <-- you already have this
  const [selectedStatus, setSelectedStatus] = useState(
    isActive ? "active" : "inactive"
  );

  // keep selectedStatus synced if isActive changes from elsewhere
  useEffect(() => {
    setSelectedStatus(isActive ? "active" : "inactive");
  }, [isActive]);

  const IconComponent = selectedIcon.icon;
  const isEditMode = !!id; // if id exists → edit mode

  useEffect(() => {
    if (!isEditMode) return;

    const fetchCategoryDetails = async () => {
      try {
        setLoading(true);
        const res = await axiosInstance.get(`/categories/get/${id}`);
        if (res.data.success && res.data.data) {
          const data = res.data.data;
          setCategoryName(data.title || "");
          setDescription(data.description || "");
          setColorCode(data.colorCode || "#3B82F6");
          setIsActive(data.isActive ?? true);

          const matchedIcon =
            iconOptions.find((icon) => icon.name === data.icon) ||
            iconOptions[4];
          setSelectedIcon(matchedIcon);
        } else {
          toast.error("Failed to fetch category details");
        }
      } catch (error) {
        console.error("Fetch Error:", error);
        toast.error("Error loading category details");
      } finally {
        setLoading(false);
      }
    };

    fetchCategoryDetails();
  }, [id]);

  //   Create or Update
  const handleAddOrUpdate = async () => {
    if (!categoryName.trim()) {
      toast.error("Please enter category name!");
      return;
    }

    const payload = {
      title: categoryName,
      description,
      icon: selectedIcon.name,
      colorCode,
      isActive,
    };

    try {
      setLoading(true);
      let response;

      if (isEditMode) {
        response = await axiosInstance.put(`/categories/update/${id}`, payload);
      } else {
        response = await axiosInstance.post(`${baseUrl}/categories/create`, payload);
      }

      if (response.data.success) {
        toast.success(isEditMode ? "Category updated successfully!" : "Category created successfully!");
        if (onAdd) onAdd();
        onClose();
      } else {
        toast.error("Something went wrong");
      }
    } catch (error) {
      console.error("Save Error:", error);
      toast.error(error.response?.data?.message || "Failed to save category");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectIcon = (icon) => {
    setSelectedIcon(icon);
    setIsDropdownOpen(false);
  };

  return (
    <div className={styles.dialogContainer}>
      {/* Header */}
      <div className={styles.dialogHeader}>
        <h2 className={styles.dialogTitle}>
          {isEditMode ? "Edit Category" : "Create New Category"}
        </h2>
        <p className={styles.dialogDescription}>
          {isEditMode
            ? "Update your category details below"
            : "Add a new category for organizing courses"}
        </p>
      </div>

      {/* Form */}
      <div className={styles.formSection}>
        {/* Category Name + Status */}
        <div className="d-flex gap-3">
          <div className={styles.fieldGroup}>
            <label htmlFor="quick-cat-name" className={styles.label}>
              Category Name *
            </label>
            <input
              id="quick-cat-name"
              type="text"
              placeholder="e.g., Development"
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              className={styles.input}
            />
          </div>

          <div className={styles.fieldGroup}>

            <label htmlFor="status" className={styles.label}>
              Status
            </label>
            {/* <select
              id="status"
              className={styles.input}
              value={isActive ? "active" : "inactive"}
              onChange={(e) => setIsActive(e.target.value === "active")}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select> */}

            <CustomSelect
              options={[
                { label: "Active", value: "active" },
                { label: "Inactive", value: "inactive" },
              ]}
              selected={selectedStatus}
              setSelected={(val) => {
                setSelectedStatus(val);
                setIsActive(val === "active");
              }}
              placeholder="Select Status"
              width="220px"
              padding="6px 12px"
              background="#f8fafc"
              border="1px solid #e2e8f0"
            />
          </div>
        </div>

        {/* Description */}
        <div className={styles.fieldGroup}>
          <label htmlFor="quick-cat-desc" className={styles.label}>
            Description
          </label>
          <textarea
            id="quick-cat-desc"
            placeholder="Describe this category..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={styles.textarea}
            rows="2"
          ></textarea>
        </div>

        <div className={styles.grid2}>
          {/* Icon Select */}
          <div className={styles.fieldGroup} style={{ position: "relative" }}>
            <label htmlFor="quick-cat-icon" className={styles.label}>
              Icon
            </label>
            <button
              type="button"
              className={styles.selectTrigger}
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            >
              <div className={styles.selectValue}>
                <IconComponent className={styles.iconSmall} />
                <span style={{ fontSize: "14px" }}>{selectedIcon.name}</span>
              </div>
              <ChevronDown className={styles.chevronIcon} size={18} />
            </button>

            {isDropdownOpen && (
              <div className={styles.dropdown}>
                {iconOptions.map((icon) => {
                  const Icon = icon.icon;
                  return (
                    <div
                      key={icon.name}
                      className={`${styles.dropdownItem} ${selectedIcon.name === icon.name
                        ? styles.activeItem
                        : ""
                        }`}
                      onClick={() => handleSelectIcon(icon)}
                    >
                      <div className={styles.leftPart}>
                        <Icon className={styles.iconSmall} />
                        <span>{icon.name}</span>
                      </div>

                      {selectedIcon.name === icon.name && (
                        <Check size={16} className={styles.check} />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>




          <div className={styles.fieldGroup}>
            <label htmlFor="quick-cat-color" className={styles.label}>
              Color Code
            </label>
            <div className={styles.colorRow}>
              <input
                id="quick-cat-color"
                type="color"
                value={colorCode}
                onChange={(e) => setColorCode(e.target.value)}
                className={styles.colorPicker}
              />
              <input
                type="text"
                readOnly
                value={colorCode}
                className={styles.colorCodeBox}
              />
            </div>
          </div>
        </div>

        {/* Preview */}
        <div className={styles.previewBox}>
          <p className={styles.previewLabel}>Preview:</p>
          <div className={styles.previewContent}>
            <div
              className={styles.previewIconWrapper}
              style={{ backgroundColor: `${colorCode}20` }}
            >
              <IconComponent
                className={styles.previewIcon}
                style={{ color: colorCode }}
              />
            </div>
            <div>
              <p className={styles.previewText}>
                {categoryName || "Category Name"}
              </p>
              <p className={styles.previewDesc}>
                {description || "Category description"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className={styles.dialogFooter}>
        <button className={styles.cancelBtn} onClick={onClose}>
          Cancel
        </button>
        <button
          className={styles.addBtn}
          onClick={handleAddOrUpdate}
          disabled={loading}
        >
          {loading
            ? isEditMode
              ? "Updating..."
              : "Adding..."
            : isEditMode
              ? "Update Category"
              : "Create Category"}
        </button>
      </div>

      {/* Close Button */}
      <button className={styles.closeBtn} onClick={onClose}>
        <X size={14} />
      </button>
    </div>
  );
};

export default AddCategory;