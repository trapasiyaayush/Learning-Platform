import React, { useState } from "react";
import { useForm } from "react-hook-form";

import styles from "./InviteUser.module.css";
import axiosInstance from "../../../api/axiosInstance";
import toast from "react-hot-toast";
import useDebounce from "../../../utils/debounce";

const InviteUser = ({ onClose, onSuccess, search}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [departmentOpen, setDepartmentOpen] = useState(false);
  const [roleOpen, setRoleOpen] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm({
    defaultValues: {
      email: "",
      department: "",
      role: "",
    },
  });

  const departments = ["Engineering", "Sales", "Marketing", "HR", "Finance"];
  const roles = ["Employee", "Manager"];

  const selectedDepartment = watch("department");
  const selectedRole = watch("role");

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      const roleValue = data.role === "Manager" ? "-1" : "0";
      const payload = {
        username: data.username,
        email: data.email,
        password: "temp@123", 
        department: data.department,
        role: +roleValue,
      };

      console.log("Payload:", payload);

      const response = await axiosInstance.post("/user/create", payload );

      if (response.status === 200 || response.status === 201) {
        toast.success("User created successfully!");
        if (onSuccess) onSuccess();
        if (onClose) onClose();
      }
    } catch (error) {
      console.error("Error creating user:", error);
      alert(error?.response?.data?.message || "Failed to create user.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDepartmentSelect = (dept) => {
    setValue("department", dept);
    setDepartmentOpen(false);
  };

  const handleRoleSelect = (role) => {
    setValue("role", role);
    setRoleOpen(false);
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <button className={styles.closeButton} onClick={onClose} aria-label="Close">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>

        <h6 className={styles.title}>Invite New User</h6>
        <p className={styles.subtitle}>Send an invitation to join your platform</p>

        <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
          {/* Email Field */}
           <div className={styles.formGroup}>
            <label className={styles.label}>User Name</label>
            <input
              type="text"
              placeholder="John Due "
              className={`${styles.input} ${errors.username ? styles.inputError : ""}`}
              {...register("username", {
                required: "User Name is required",
              })}
            />
            {errors.username && <span className={styles.errorText}>{errors.username.message}</span>}
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>Email Address</label>
            <input
              type="email"
              placeholder="user@company.com"
              className={`${styles.input} ${errors.email ? styles.inputError : ""}`}
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: "Invalid email address",
                },
              })}
            />
            {errors.email && <span className={styles.errorText}>{errors.email.message}</span>}
          </div>

          {/* Department Dropdown */}
          <div className={styles.formGroup}>
            <label className={styles.label}>Department</label>
            <div className={styles.selectWrapper}>
              <button
                type="button"
                className={`${styles.select} ${errors.department ? styles.inputError : ""}`}
                onClick={() => setDepartmentOpen(!departmentOpen)}
              >
                <span className={selectedDepartment ? styles.selectedText : styles.placeholderText}>
                  {selectedDepartment || "Select department"}
                </span>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                  className={`${styles.chevron} ${departmentOpen ? styles.chevronOpen : ""}`}>
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </button>
              <input type="hidden" {...register("department", { required: "Department is required" })} />
              {departmentOpen && (
                <div className={styles.dropdown}>
                  {departments.map((dept) => (
                    <div key={dept} className={styles.dropdownItem} onClick={() => handleDepartmentSelect(dept)}>
                      {dept}
                    </div>
                  ))}
                </div>
              )}
            </div>
            {errors.department && <span className={styles.errorText}>{errors.department.message}</span>}
          </div>

          {/* Role Dropdown */}
          <div className={styles.formGroup}>
            <label className={styles.label}>Role</label>
            <div className={styles.selectWrapper}>
              <button
                type="button"
                className={`${styles.select} ${errors.role ? styles.inputError : ""}`}
                onClick={() => setRoleOpen(!roleOpen)}
              >
                <span className={selectedRole ? styles.selectedText : styles.placeholderText}>
                  {selectedRole || "Select role"}
                </span>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                  className={`${styles.chevron} ${roleOpen ? styles.chevronOpen : ""}`}>
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </button>
              <input type="hidden" {...register("role", { required: "Role is required" })} />
              {roleOpen && (
                <div className={styles.dropdown}>
                  {roles.map((role) => (
                    <div key={role} className={styles.dropdownItem} onClick={() => handleRoleSelect(role)}>
                      {role}
                    </div>
                  ))}
                </div>
              )}
            </div>
            {errors.role && <span className={styles.errorText}>{errors.role.message}</span>}
          </div>

          {/* Buttons */}
          <div className={styles.buttonGroup}>
            <button type="button" className={styles.cancelButton} onClick={onClose} disabled={isSubmitting}>
              Cancel
            </button>
            <button type="submit" className={styles.submitButton} disabled={isSubmitting}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={styles.buttonIcon}>
                <rect x="2" y="4" width="20" height="16" rx="2"></rect>
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path>
              </svg>
              {isSubmitting ? "Sending..." : "Send Invitation"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default InviteUser;
