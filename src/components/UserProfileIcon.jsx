import { useEffect, useRef, useState } from "react";
import styles from "./UserProfileIcon.module.css";
import { useNavigate } from "react-router-dom";
import iconMap from "../config/iconMap";

function UserProfileIcon({
  userProfile = "",
  username = "",
  role = "",
  children,
}) {
  const [isActive, setIsActive] = useState(false);
  const navigate = useNavigate();
  const containerRef = useRef(null);

  async function handleLogout() {
    try {
      await fetch("http://localhost:5001/api/logout", {
        method: "POST",
        credentials: "include",
      });
      navigate("/login");
    } catch (err) {
      console.error(err);
    }
  }

  useEffect(() => {
    if (!isActive) return;

    function handleKeyPress(e) {
      e.key === "Escape" && removePopup();
    }

    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        removePopup();
      }
    }

    document.addEventListener("keydown", handleKeyPress);
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("keydown", handleKeyPress);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isActive]);

  function removePopup() {
    setIsActive((isActive) => !isActive);
  }

  return (
    <div
      className={styles.userProfileContainer}
      onClick={removePopup}
      ref={containerRef}
    >
      <div className={styles.userProfileIcon}>
        <img className={styles.userProfileImg} src={userProfile} />
      </div>

      {isActive && (
        <div className={styles.popupProfile}>
          <div className={styles.popupProfileInfo}>
            <div className={styles.userProfileIconCustom}>
              <img className={styles.userProfileImg} src={userProfile} />
            </div>
            <div className={styles.userProfileData}>
              <p className={styles.username}>{username}</p>
              <p className={styles.userRole}>{role}</p>
            </div>
          </div>

          <div className={styles.popupProfileActions}>{children}</div>
          <div className={styles.popupProfileLogout}>
            <p className={styles.logout} onClick={handleLogout}>
              <span className={styles.btns}>{iconMap.logout}</span>Se
              déconnecter
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserProfileIcon;
