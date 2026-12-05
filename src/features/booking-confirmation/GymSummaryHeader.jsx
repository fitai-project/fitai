import styles from "./GymSummaryHeader.module.css";

const GymSummaryHeader = ({ name, address, thumbnailUrl }) => {
  return (
    <header className={styles.summary}>
      <img src={thumbnailUrl} alt={name} className={styles.thumbnail} />
      <div className={styles.info}>
        <div className={styles.titleRow}>
          <h1 className={styles.name}>{name}</h1>
          <span className={styles.badge}>MEMBRE</span>
        </div>
        <p className={styles.address}>{address}</p>
      </div>
    </header>
  );
};

export default GymSummaryHeader;