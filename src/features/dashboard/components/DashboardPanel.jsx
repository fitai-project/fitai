import styles from "./DashboardPanel.module.css";

function DashboardPanel({ children, className = "" }) {
  return <div className={`${styles.panel} ${className}`}>{children}</div>;
}

export default DashboardPanel;
