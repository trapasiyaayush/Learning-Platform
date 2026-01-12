import React, { useState, useEffect } from "react";
import Table from "../../Table/Table";
import styles from "../../Analytics/Department/Department.module.css";
import axiosInstance from "../../../api/axiosInstance";
import toast from "react-hot-toast";
import Loader from "../../Loader/Loader";

const PendingInvitations = () => {
  const baseUrl = import.meta.env.VITE_REACT_API_URL;
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true); //  Track which email is being resent
  const [resendingEmail, setResendingEmail] = useState(null);


  useEffect(() => {
    fetchData();
  }, []);
  //! List of pending user 
  const fetchData = async () => {
    try {
      setLoading(true);

      const response = await axiosInstance.get(`${baseUrl}/user/list`, {
        params: { isPendingInvite: false },
      });

      const result = response.data?.data?.data?.users;
      console.log("Pending Invites Result:", result);

      if (Array.isArray(result) && result.length > 0) {
        const pending = result.map((user) => ({
          id: user._id,
          email: user.email || "N/A",
          department: user.department || "-",
          invitedBy: "Admin", // Placeholder
          invitedOn: new Date(user.createdAt).toLocaleDateString(),
          password: user.password
        }));

        setData(pending);
      } else {
        console.warn("Invalid API format, no pending users found");
        setData([]);
      }

      setLoading(false);
    } catch (err) {
      console.error("Error fetching pending invitations:", err);
      setData([]);
      setLoading(false);
    }
  };
  //! delete pending user
  async function deleteUser(id) {
    try {
      const deletedUser = await axiosInstance.delete(`${baseUrl}/user/delete/${id}`)
      toast.success("User Delete Successfully")
      fetchData()
    } catch (error) {
      console.log('error: ', error);
    }
  }
  //!RESEND Invitation Function
  const handleResend = async (email, password) => {
    console.log('password: ', password);
    try {
      setResendingEmail(email);
      console.log("Resending invitation to:", email);

      const body = {
        email: email,
        password: password,
      };

      const response = await axiosInstance.post(`/user/resendInvation`, body);
      console.log("Resend API Response:", response.data);
      if (response.data?.success || response.status === 200) {
        toast.success(`Invitation resent to ${email}`);
      } else {
        toast.warn(`Unexpected response while resending invitation.`);
      }
    } catch (error) {
      console.error("Error resending invitation:", error);
      toast.error(`Failed to resend invitation for ${email}`);
    } finally {
      setResendingEmail(null);
    }
  };



  const headers = ["Email", "Department", "Invited By", "Invited On", "Actions"];


  const renderRow = (invitation) => (
    <>
      <td>{invitation.email}</td>
      <td>{invitation.department}</td>
      <td>{invitation.invitedBy}</td>
      <td>{invitation.invitedOn}</td>
      <td>
        <div className={styles.actionsCell}>
          <button
            className={styles.actionBtn}
            onClick={() => handleResend(invitation.email, invitation.password)}
            title="Resend invitation"
            disabled={resendingEmail === invitation.email} //   Prevent double-click
          >
            {resendingEmail === invitation.email ? (
              <>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={styles.loadingIcon}
                >
                  <circle cx="12" cy="12" r="10" strokeOpacity="0.25"></circle>
                  <path d="M12 2a10 10 0 0 1 10 10"></path>
                </svg>
                Sending...
              </>
            ) : (
              <>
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
                >
                  <path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"></path>
                  <rect x="2" y="4" width="20" height="16" rx="2"></rect>
                </svg>
                Resend
              </>
            )}
          </button>

          <button
            className={styles.deleteBtn}
            onClick={() => deleteUser(invitation.id)}
            title="Delete invitation"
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
            >
              <path d="M10 11v6"></path>
              <path d="M14 11v6"></path>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"></path>
              <path d="M3 6h18"></path>
              <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
          </button>
        </div>
      </td>
    </>
  );

  if (loading) {
    return <Loader />;
  }

  return (
    <div className={styles.containers}>
      <div className={styles.header}>
        <h1 className={styles.title}>Pending Invitations</h1>
        <p className={styles.subtitle}>
          Users who have been invited but haven't joined yet
        </p>
      </div>

      <div className={styles.tables}>
        <Table headers={headers} data={data} renderRow={renderRow} />
      </div>
    </div>
  );
};

export default PendingInvitations;
