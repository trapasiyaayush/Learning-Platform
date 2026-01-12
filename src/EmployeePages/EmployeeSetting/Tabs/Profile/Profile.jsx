import React from "react";
import { useForm } from "react-hook-form";
import styles from "./Profile.module.css";
import { Camera } from "lucide-react";

export default function Profile() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      firstName: "John",
      lastName: "Doe",
      email: "john.doe@company.com",
      phone: "+1 (555) 123-4567",
      department: "Engineering",
      bio: "Software engineer passionate about learning and development.",
    },
  });

  const onSubmit = (data) => {
    console.log("Profile data submitted:", data);
  };

  return (
    <div className={styles.profileContainer}>
      <h3 className={styles.title}>Profile Information</h3>
      <p className={styles.subtitle}>
        Update your personal details and profile picture
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
        {/* Profile Picture */}
        <div className={styles.photoSection}>
          <img
            src="https://api.dicebear.com/7.x/avataaars/svg?seed=employee1"
            alt="Profile Avatar"
            className={styles.avatar}
          />
          <div>
            <button type="button" className={styles.changePhotoBtn}>
              <Camera size={16} /> Change Photo
            </button>
            <p className={styles.fileNote}>JPG, PNG or GIF. Max 2MB</p>
          </div>
        </div>

        <hr className={styles.divider} />

        {/* Name Fields */}
        <div className={styles.row}>
          <div className={styles.fieldGroup}>
            <label>First Name</label>
            <input {...register("firstName", { required: true })} />
            {errors.firstName && (
              <span className={styles.error}>First name is required</span>
            )}
          </div>

          <div className={styles.fieldGroup}>
            <label>Last Name</label>
            <input {...register("lastName", { required: true })} />
            {errors.lastName && (
              <span className={styles.error}>Last name is required</span>
            )}
          </div>
        </div>

        {/* Email */}
        <div className={styles.fieldGroup}>
          <label>Email Address</label>
          <input
            type="email"
            {...register("email", {
              required: true,
              pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            })}
          />
          {errors.email && (
            <span className={styles.error}>Enter a valid email address</span>
          )}
        </div>

        {/* Phone */}
        <div className={styles.fieldGroup}>
          <label>Phone Number</label>
          <input
            type="tel"
            {...register("phone", { required: true })}
          />
          {errors.phone && (
            <span className={styles.error}>Phone number is required</span>
          )}
        </div>

        {/* Department */}
        <div className={styles.fieldGroup}>
          <label>Department</label>
          <input disabled {...register("department")} />
          <p className={styles.infoText}>
            Contact your manager to update department
          </p>
        </div>

        {/* Bio */}
        <div className={styles.fieldGroup}>
          <label>Bio</label>
          <textarea
            placeholder="Tell us about yourself..."
            {...register("bio")}
          ></textarea>
        </div>

        {/* Buttons */}
        <div className={styles.buttonRow}>
          <button type="button" className={styles.cancelBtn}>
            Cancel
          </button>
          <button type="submit" className={styles.saveBtn}>
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}
