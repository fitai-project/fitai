import styles from "./ScheduleCard.module.css";

function ScheduleCard({
  userProfile = "",
  username = "",
  scheduleTime = "",
  isActive = false,
  className = "",
  iconClassName = "",
  timeVariant = "",
  badge,
  description,
  children,
}) {
  return (
    <div
      className={`${styles.scheduleCard} ${isActive && styles.scheduleCardActive} ${className}`}
    >
      <div className={`${styles.scheduleCardIcon} ${iconClassName}`}>
        <img src={userProfile} alt="User profile" />
      </div>
      <div className={styles.scheduleCardData}>
        <div className={styles.alignRow}>
          <p className={styles.username}>{username}</p>
          {badge}
        </div>

        {scheduleTime && (
          <div className={styles.scheduleTimeContainer}>
            <span className={styles.dot}></span>
            <p
              className={`${styles.scheduleTime} ${timeVariant === "highlight" ? styles.scheduleTimeHighlight : ""}`}
            >
              {scheduleTime}
            </p>
          </div>
        )}

        {description && <p className={styles.description}>{description}</p>}
      </div>

      {children && <div className={styles.btnContainer}>{children}</div>}
    </div>
  );
}

export default ScheduleCard;
