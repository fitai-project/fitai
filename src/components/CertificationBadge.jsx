import iconMap from "../config/iconMap";
import styles from "./CertificationBadge.module.css";

function CertificationBadge({ label, downloadUrl }) {
  return (
    <a
      href={downloadUrl}
      className={styles.badge}
      aria-label={`Télécharger ${label}`}
    >
      <span className={styles.icon}>{iconMap.valid}</span>
      <p className={styles.label}>{label}</p>
    </a>
  );
}

export default CertificationBadge;
