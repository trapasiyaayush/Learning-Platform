import React, { useState, useEffect } from "react";
import axiosInstance from "../../api/axiosInstance";
import styles from "./User.module.css";
import Table from "../Table/Table";
import PendingInvites from "./PendingInvites/PendingInvites";
import InviteUser from "./InviteUser/InviteUser";
import AssignCourses from "./AssignCourses/AssignCourses";
import toast from "react-hot-toast";
import useDebounce from "../../utils/debounce";
import SimpleLoader from "../Loader/SimpleLoader/SimpleLoader";

const User = () => {
  const [activeTab, setActiveTab] = useState("all");
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(false)
  const userSearch = useDebounce(search, 500)

  const defaultData = {
    totalUsers: 0,
    activeUsers: 0,
    pendingInvites: 0,
    managers: 0,
    users: [],
  };

  const [userData, setUserData] = useState(defaultData);


  const fetchUserData = async () => {
    try {
      setLoading(true)
      const response = await axiosInstance.get("/user/list", {
        params: {
          search: userSearch
        }
      });
      const result = response.data?.data?.data;

      if (result) {
        const { summary, users } = result;

        const formattedUsers = users.map((u) => ({
          id: u._id,
          name: u.username || "N/A",
          email: u.email || "N/A",
          department: u.department || "-",
          role: u.role === "-1" ? "Manager" : "Employee",
          courses: 0,
          status: u.isActive ? "Active" : "Inactive",
          lastActive: new Date(u.createdAt).toLocaleDateString(),
          avatar: u.username ? u.username.charAt(0).toUpperCase() : "U",
        }));

        setUserData({
          totalUsers: summary.totalUsers || 0,
          activeUsers: summary.activeUsers || 0,
          pendingInvites: summary.pendingInvites || 0,
          managers: summary.managers || 0,
          users: formattedUsers,
        });
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
    } finally {
      setLoading(false)
    }
  };
  useEffect(() => {
    fetchUserData();
  }, [userSearch]);

  const handleSelectUser = (userId) => {
    setSelectedUsers((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  };

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedUsers(userData.users.map((u) => u.id));
    } else {
      setSelectedUsers([]);
    }
  };

  const handleAssignCourses = (courseIds) => {
    console.log("Assigning courses:", courseIds, "to users:", selectedUsers);

    axiosInstance.post("/user-course/assign", {
      userId: selectedUsers,
      courseIds: courseIds
    });

    toast.success("Course Assigned SuccessFully")
    setSelectedUsers([]);
  };

  const allSelected =
    userData.users.length > 0 &&
    selectedUsers.length === userData.users.length;

  const tableHeaders = [
    <input
      type="checkbox"
      className={styles.checkbox}
      checked={allSelected}
      onChange={(e) => handleSelectAll(e.target.checked)}
    />,
    "User",
    "Department",
    "Role",
    "Courses",
    "Status",
    "Last Active",
    "",
  ];

  const renderRow = (user) => (
    <>
      <td>
        <input
          type="checkbox"
          className={styles.checkbox}
          checked={selectedUsers.includes(user.id)}
          onChange={() => handleSelectUser(user.id)}
        />
      </td>
      <td>
        <div className={styles.userCell}>
          <div className={styles.avatar}>{user.avatar}</div>
          <div className={styles.userInfo}>
            <div className={styles.userName}>{user.name}</div>
            <div className={styles.userEmail}>{user.email}</div>
          </div>
        </div>
      </td>
      <td>{user.department}</td>
      <td>
        <span
          className={`${styles.roleBadge} ${user.role === "Manager" ? styles.managerBadge : styles.employeeBadge
            }`}
        >
          {user.role}
        </span>
      </td>
      <td>{user.courses}</td>
      <td>
        <span className={styles.statusBadge}>{user.status}</span>
      </td>
      <td>{user.lastActive}</td>
      <td>
        <button className={styles.menuButton}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="1"></circle>
            <circle cx="12" cy="5" r="1"></circle>
            <circle cx="12" cy="19" r="1"></circle>
          </svg>
        </button>
      </td>
    </>
  );

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          {/* <h1 className={styles.title}>User Management</h1>
          <p className={styles.subtitle}>
            Manage team members and their learning assignments
          </p> */}
        </div>
        {/* <button
          className={styles.inviteButton}
          onClick={() => setShowInviteModal(true)}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-user-plus h-4 w-4 mr-2"
          >
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
            <line x1="19" x2="19" y1="8" y2="14"></line>
            <line x1="22" x2="16" y1="11" y2="11"></line>
          </svg>
          Invite User
        </button> */}
      </div>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Total Users</div>
          <div className={styles.statValue}>{userData.totalUsers}</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Active Users</div>
          <div className={styles.statValue}>{userData.activeUsers}</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Pending Invites</div>
          <div className={styles.statValue}>{userData.pendingInvites}</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Managers</div>
          <div className={styles.statValue}>{userData.managers}</div>
        </div>
      </div>

      <div className={styles.btnSection}>
        <div className={styles.tabs}>
          <button
            className={`${styles.tab} ${activeTab === "all" ? styles.activeTab : ""
              }`}
            onClick={() => setActiveTab("all")}
          >
            All Users
          </button>
          <button
            className={`${styles.tab} ${activeTab === "pending" ? styles.activeTab : ""
              }`}
            onClick={() => setActiveTab("pending")}
          >
            Pending Invites
          </button>


        </div>
        <button
          className={styles.inviteButton}
          onClick={() => setShowInviteModal(true)}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-user-plus h-4 w-4 mr-2"
          >
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
            <line x1="19" x2="19" y1="8" y2="14"></line>
            <line x1="22" x2="16" y1="11" y2="11"></line>
          </svg>
          Invite User
        </button>
      </div>

      {activeTab === "all" ? (
        <div className={styles.teamSection}>
          <div className={styles.teamHeader}>
            <div>
              <h4 className={styles.teamTitle}>Team Members</h4>
              <p className={styles.teamSubtitle}>
                Manage and assign courses to your team
              </p>
            </div>
            <button
              className={styles.assignButton}
              onClick={() => {
                if (selectedUsers.length > 0) {
                  setShowAssignModal(true);
                } else {
                  toast.error("Please Select User First")
                }
              }}
            >
              Assign Courses ({selectedUsers.length})
            </button>
          </div>

          <div className={styles.searchBox}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className={styles.searchIcon}
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m21 21-4.34-4.34"></path>
              <circle cx="11" cy="11" r="8"></circle>
            </svg>
            <input
              type="text"
              placeholder="Search users..."
              onChange={(e) => {
                setSearch(e.target.value)
              }}
              className={styles.searchInput}
            />
          </div>
          {
            loading ? <SimpleLoader /> : <Table
              headers={tableHeaders}
              data={userData.users}
              renderRow={renderRow}
            />
          }

        </div>
      ) : (
        <PendingInvites />
      )}

      {showInviteModal && (
        <InviteUser
          search={search}
          onClose={() => setShowInviteModal(false)}
          onSuccess={fetchUserData}
        />
      )}

      {showAssignModal && (
        <AssignCourses
          onClose={() => setShowAssignModal(false)}
          selectedUsers={selectedUsers}
          onAssign={handleAssignCourses}
        />
      )}
    </div>
  );
};

export default User;