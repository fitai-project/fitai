import styles from "./ProgressBar.module.css";
import Header from "./Header";

function ProgressBar({ label = "", percentage = "20", message = "" }) {
  return (
    <div className={styles.progressBar}>
      <Header headerTitle={label} className={styles.customHeader} />
      <div className={styles.barContainer}>
        <div
          className={styles.barFill}
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
      <h2 className={styles.message}>{`Profil complété à ${percentage}%`}</h2>
      <p className={styles.moreInfo}>{message}</p>
    </div>
  );
}

export default ProgressBar;
