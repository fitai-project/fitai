// RoleCard.jsx
import styles from "./RoleCard.module.css";

function RoleCard({ role, name, onSelect, checked, children }) {
  return (
    <div
      className={`${styles.roleCardOuter} ${checked ? styles.selected : ""}`}
    >
      <label className={styles.roleCard}>
        <input
          type="radio"
          name={name}
          value={role.title}
          onChange={onSelect}
          className={styles.hide}
        />
        <div
          className={styles.roleCardBg}
          style={{ backgroundImage: `url(${role.backgroundImage})` }}
        />
        <div className={styles.roleCardOverlay} />
        <span className={styles.icon}>{role.icon}</span>
        {children}
      </label>
    </div>
  );
}

export default RoleCard;
