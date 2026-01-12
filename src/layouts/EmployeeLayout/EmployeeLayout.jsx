import React from "react";
import { Outlet, useLocation } from "react-router-dom";
import styles from './EmployeeLayout.module.css'
import Sidebar from "../../Components/Sidebar/Sidebar";
import Header from "../../Components/Header/Header";
import { Toaster } from "react-hot-toast";

const EmployeeLayout = () => {
  const location = useLocation();
  const isMessagePage = location.pathname === '/employee/message';

  return (
    <div className={styles.layout}>
      <Sidebar />
<Toaster  toastOptions={{
          style: {
            zIndex: 999999999,
          },
        }}/>
      <div className={`${styles.main} ${!isMessagePage ? 'p-8' : ''}`}>
        {!isMessagePage && <Header />}
        <main className={isMessagePage ? '' : styles.content}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default EmployeeLayout;