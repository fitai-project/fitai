import styles from "./StatusIndicator.module.css";

function StatusIndicator({ role = "", className = "", color, children }) {
  const resolvedColor =
    color || (role.toLowerCase() === "coach" ? "purple" : "cyan");

  return (
    <div
      className={`${styles.statusIndicatorContainer} ${className}`}
      style={{ backgroundColor: `var(--${resolvedColor})` }}
    >
      {children ?? <p className={styles.status}>{role}</p>}
    </div>
  );
}

export default StatusIndicator;
