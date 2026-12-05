import styles from "./UploadFilesCard.module.css";
import iconMap from "../../../config/iconMap";

function UploadFilesCard({ fileType = "", fileName = "", onDelete }) {
  const icon =
    fileType === "image"
      ? iconMap.fileImage
      : fileType === "certif"
        ? iconMap.file
        : iconMap.fileImage;

  return (
    <div className={styles.uploadCard}>
      <div className={styles.leftSide}>
        <span className={styles.upload}>{icon}</span>
        <p className={styles.fileName}>{fileName}</p>
      </div>

      <span className={styles.btn} onClick={onDelete}>
        {iconMap.delete}
      </span>
    </div>
  );
}

export default UploadFilesCard;
