import React, { useEffect, useState } from "react";
import { useNetwork } from "../../hooks/useNetwork";
import styles from "./StatusBar.module.css";

export default function StatusBar() {
  const online = useNetwork();
  const [showOnlineBanner, setShowOnlineBanner] = useState(false);

  useEffect(() => {
    if (online) {
      setShowOnlineBanner(true);
      const t = setTimeout(() => setShowOnlineBanner(false), 3000);
      return () => clearTimeout(t);
    }
  }, [online]);

  return (
    <>
      {!online && (
        <div className={`${styles.banner} ${styles.offline}`}>
          🔴 You are Offline
        </div>
      )}

      {online && showOnlineBanner && (
        <div className={`${styles.banner} ${styles.online}`}>
          🟢 Back Online
        </div>
      )}
    </>
  );
}
