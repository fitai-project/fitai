import Spinner from "./Spinner";
import styles from "./PageLoader.module.css";

/**
 * Full-section loading state: a centered spinner (+ optional caption) used
 * whenever a page/panel is waiting on its initial fetch, in place of a bare
 * "Chargement..." text node.
 */
function PageLoader({ label = "Chargement...", fullScreen = true, className = "" }) {
  return (
    <div
      className={`${styles.loader} ${fullScreen ? styles.fullScreen : ""} ${className}`}
      role="status"
      aria-live="polite"
    >
      <Spinner size="lg" />
      {label && <p className={styles.label}>{label}</p>}
    </div>
  );
}

export default PageLoader;
