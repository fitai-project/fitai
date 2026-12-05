// QuickActionsPanel.jsx
import { Link } from "react-router-dom";
import styles from "./QuickAction.module.css";
import DashboardPanel from "./DashboardPanel";

function QuickActionsPanel({ actions = [], className }) {
  // actions: [{ id, label, icon, href }]
  return (
    <DashboardPanel className={`${styles.actionsPanel} ${className || ""}`}>
      <p className={styles.panelTitle}>Actions rapides</p>

      <nav className={styles.actionsList}>
        {actions.map(({ id, label, icon, href }) => (
          <Link key={id} to={href} className={styles.actionRow}>
            <div className={styles.actionIconContainer}>
              <span className={styles.actionIcon}>{icon}</span>
            </div>
            <span className={styles.actionLabel}>{label}</span>
          </Link>
        ))}
      </nav>
    </DashboardPanel>
  );
}

export default QuickActionsPanel;
