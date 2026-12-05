import { useRef } from "react";
import iconMap from "../config/iconMap";
import styles from "./AvatarUpload.module.css";

function AvatarUpload({
  avatarUrl,
  onAvatarChange,
  label = "Modifier la photo",
}) {
  const fileInputRef = useRef(null);

  return (
    <div className={styles.profileContainer}>
      <div className={styles.imgContainer}>
        <img
          className={styles.userProfile}
          src={avatarUrl}
          alt="Photo de profil"
        />
        <span
          className={styles.editProfile}
          onClick={() => fileInputRef.current.click()}
        >
          {iconMap.camera}
        </span>
        <input
          type="file"
          accept="image/*"
          ref={fileInputRef}
          onChange={onAvatarChange}
          style={{ display: "none" }}
        />
      </div>
      <p className={styles.profileContainerInfo}>{label}</p>
    </div>
  );
}

export default AvatarUpload;
