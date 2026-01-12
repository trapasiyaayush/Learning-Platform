import React from "react";
import { Outlet, useLocation } from "react-router-dom";
// import Navbar from "../components/Navbar/Navbar";
import styles from "./DashboardLayout.module.css";
import Sidebar from "../Components/Sidebar/Sidebar";
import Header from "../Components/Header/Header";
import { Toaster } from "react-hot-toast";

const DashboardLayout = () => {
  const location = useLocation();
  const isMessagePage = location.pathname === '/Adminmessage';
  return (
    <div className={styles.layout}>
      <Sidebar />
      <Toaster position="bottom-right" />
      <div className={styles.main} >
        {!isMessagePage && <Header />}
        <main className={isMessagePage ? '' : styles.content}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
