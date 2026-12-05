import styles from "./StatsCard.module.css";

function StatsCard({
  statsCardTitle = "Reservation",
  statsCardIcon,
  statsCardIndicator = "En attente",
  statsCardData,
  className,
}) {
  return (
    <div className={styles.statsCardContainer}>
      <div className={styles.cardHeaderContainer}>
        <div className={styles.statsCardIcon}>{statsCardIcon}</div>
        <span className={styles.statsCardIndicator}>{statsCardIndicator}</span>
      </div>
      <div className={styles.statsCardDataContainer}>
        <p className={`${styles.statsCardData} ${className}`}>
          {" "}
          {statsCardData}
        </p>
        <p className={styles.statsCardTitle}>{statsCardTitle}</p>
      </div>
    </div>
  );
}

export default StatsCard;
