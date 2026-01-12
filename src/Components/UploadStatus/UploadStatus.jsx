import { useSelector } from "react-redux";
import styles from "./UploadStatus.module.css";

export default function UploadStatus() {
  const progress = useSelector((state) => state.uploads.progress);

  const ids = Object.keys(progress);
  if (!ids.length) return null;

  return (
    <div className={styles.container}>
      {ids.map((fileId) => (
        <div key={fileId} className={styles.item}>
          <div className={styles.title}>Uploading Video...</div>
          <div className={styles.bar}>
            <div
              className={styles.fill}
              style={{ width: progress[fileId] + "%" }}
            />
          </div>
          <span className={styles.text}>{progress[fileId]}%</span>
        </div>
      ))}
    </div>
  );
}
