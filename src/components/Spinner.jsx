import styles from "./Spinner.module.css";

/**
 * A small animated ring used to represent an in-flight async task (fetch,
 * submit, upload...) instead of a plain "Chargement..." text.
 * Inherits its color from `color` (defaults to the brand accent), so it can
 * be dropped inside a colored button/surface and still read clearly.
 */
function Spinner({ size = "md", color, className = "" }) {
  return (
    <span
      className={`${styles.spinner} ${styles[`spinner--${size}`]} ${className}`}
      style={color ? { color } : undefined}
      role="status"
      aria-label="Chargement"
    />
  );
}

export default Spinner;
