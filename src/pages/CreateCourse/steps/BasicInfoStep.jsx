import React, { useState, useEffect, useCallback } from "react";
import styles from "./BasicInfoStep.module.css";
import { LuUpload } from "react-icons/lu";
import CustomSelect from "../../../Components/CustomSelect/CustomSelect";
import AddLevel from "../../../PopUp/AddLevel/AddLevel";
import AddCategory from "../../../PopUp/AddCategory/AddCategory";
import axiosInstance from "../../../api/axiosInstance";
import toast from "react-hot-toast";

const BasicInfoStep = ({ data, onChange }) => {
  const [selectedCategory, setSelectedCategory] = useState(
    data.categoryId || ""
  );
  const [options, setOptions] = useState([]);
  const [selectedLevel, setSelectedLevel] = useState(data.levelId || "");
  console.log("selectedLevel: ", selectedLevel);
  const [levelOption, setLevelOptions] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await axiosInstance.get("/categories/getCategories");
      if (res.data?.success && Array.isArray(res.data.data)) {
        const formatted = res.data.data.map((item) => ({
          label: item.title,
          value: item._id,
          color: item.colorCode,
        }));
        setOptions(formatted);
      } else {
        toast.error("Failed to load categories!");
      }
    } catch (err) {
      console.error("Error fetching categories:", err);
      toast.error("Error fetching categories!");
    }
  }, []);

  const fetchLevels = useCallback(async () => {
    try {
      const res = await axiosInstance.get("/level/getLevels");
      if (res.data?.success && Array.isArray(res.data.data)) {
        const formatted = res.data.data.map((item) => ({
          label: item.title,
          value: item._id,
          color: item.colorCode,
        }));
        setLevelOptions(formatted);
      } else {
        toast.error("Failed to load levels!");
      }
    } catch (err) {
      console.error("Error fetching levels:", err);
      toast.error("Error fetching levels!");
    }
  }, []);

  // initial load
  useEffect(() => {
    fetchCategories();
    fetchLevels();
  }, [fetchCategories, fetchLevels]);

  //  Sync selection with parent
  useEffect(() => {
    if (selectedCategory) onChange("categoryId", selectedCategory);
  }, [selectedCategory]);

  useEffect(() => {
    if (selectedLevel) onChange("levelId", selectedLevel);
  }, [selectedLevel]);

  //  Handle Thumbnail Upload
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setSelectedFile(file);
    toast.loading("Uploading image...", { id: "upload" });

    try {
      //  Prepare payload for /media/upload
      const formData = new FormData();
      formData.append("files", file);
      formData.append("placeName", "/form/images");

      const res = await axiosInstance.post("/media/upload", formData);
      console.log("res: ", res.data.data[0]);

      if (res.data?.data?.length > 0) {
        const uploadedUrl = res.data.data[0];
        console.log("uploadedUrl: ", uploadedUrl);
        toast.success("Image uploaded successfully!", { id: "upload" });

        //  send to parent
        onChange("thumbnailUrl", uploadedUrl);
      } else {
        toast.error("Failed to upload image!", { id: "upload" });
      }
    } catch (error) {
      console.error(" Upload error:", error);
      toast.error("Image upload failed!", { id: "upload" });
    }
  };
  //  Add new category or level
  const handleAddNewCategory = async (newItem) => {
    try {
      await fetchCategories();

      const id = newItem?.value ?? newItem?._id ?? newItem?.id;
      if (id) {
        setSelectedCategory(id);
        onChange("categoryId", id);
      }
      toast.success("Category added and list refreshed!");
    } catch (err) {
      console.error("Error refreshing categories after add:", err);
      toast.error("Could not refresh categories after add.");
    }
  };

  const handleAddNewLevel = async (newItem) => {
    try {
      await fetchLevels();

      const id = newItem?.value ?? newItem?._id ?? newItem?.id;
      if (id) {
        setSelectedLevel(id);
        onChange("levelId", id);
      }
      toast.success("Level added and list refreshed!");
    } catch (err) {
      console.error("Error refreshing levels after add:", err);
      toast.error("Could not refresh levels after add.");
    }
  };

  return (
    <div className={styles.basicForm}>
      <h4 className={styles.basicInfo}>Basic Information</h4>
      <p style={{ color: "#64748b", fontSize: ".9rem" }}>
        Enter the basic details of your course
      </p>

      {/* Course Title */}
      <div className={styles.inputGroup}>
        <label>Course Title</label>
        <input
          type="text"
          placeholder="e.g., Advanced React Development"
          value={data.title}
          onChange={(e) => onChange("title", e.target.value)}
        />
      </div>

      {/* Description */}
      <div className={styles.inputGroup}>
        <label>Description</label>
        <textarea
          placeholder="Describe what students will learn in this course..."
          value={data.description}
          onChange={(e) => onChange("description", e.target.value)}
        />
      </div>

      {/* Category & Level */}
      <div className={`${styles.row} mb-2`}>
        <div className={styles.inputGroup}>
          <label>Category</label>
          <CustomSelect
            options={options}
            selected={selectedCategory}
            setSelected={setSelectedCategory}
            placeholder="Select Category"
            labels="Category"
            padding="6px 12px"
            width="100%"
            showAddOption
            onAdd={handleAddNewCategory}
            customModalComponent={(props) => (
              <AddCategory
                {...props}
                onAdd={(newItem) => handleAddNewCategory(newItem)}
              />
            )}
          />
        </div>

        <div className={styles.inputGroup}>
          <label>Level</label>
          <CustomSelect
            options={levelOption}
            selected={selectedLevel}
            setSelected={setSelectedLevel}
            placeholder="Select Level"
            labels="Level"
            padding="6px 12px"
            width="100%"
            showAddOption
            onAdd={handleAddNewLevel}
            customModalComponent={(props) => (
              <AddLevel
                {...props}
                onAdd={(newItem) => handleAddNewLevel(newItem)}
              />
            )}
          />
        </div>
      </div>

      {/* Duration & Instructor */}
      <div className={styles.row}>
        <div className={styles.inputGroup}>
          <label>Duration</label>
          <input
            type="text"
            placeholder="e.g., 8 hours"
            value={data.duration}
            onChange={(e) => onChange("duration", e.target.value)}
          />
        </div>
        <div className={styles.inputGroup}>
          <label>Instructor Name</label>
          <input
            type="text"
            placeholder="e.g., John Doe"
            value={data.instructorName}
            onChange={(e) => onChange("instructorName", e.target.value)}
          />
        </div>
      </div>

      {/* Thumbnail Upload */}
      <div className={styles.inputGroup}>
        <label>Course Thumbnail</label>
        <div className={styles.uploadBox}>
          <input
            type="file"
            id="thumbnail"
            onChange={handleFileChange}
            accept="image/*"
          />
          <label htmlFor="thumbnail">
            {!data.thumbnailUrl && (
              <LuUpload
                size={30}
                style={{ color: "#99a1af", marginBottom: "10px" }}
              />
            )}{" "}
            <br />
            {data.thumbnailUrl ? (
              <div style={{ marginTop: "10px" }}>
                <img
                  src={data.thumbnailUrl}
                  alt="Thumbnail Preview"
                  style={{ width: "100%", borderRadius: "8px" }}
                  loading="lazy"
                />
              </div>
            ) : (
              <>
                <span style={{ color: "#4a5565", fontSize: ".875rem" }}>
                  Click to upload or drag and drop <br />
                </span>
                <span style={{ color: "#6a7282", fontSize: ".75rem" }}>
                  PNG, JPG up to 10MB
                </span>
              </>
            )}
          </label>
        </div>
      </div>
    </div>
  );
};

export default BasicInfoStep;






