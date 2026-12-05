import styles from "./DayFilterTabs.module.css";

const DAYS = [
  { value: "today", label: "AUJOURD'HUI" },
  { value: "tomorrow", label: "DEMAIN" },
  { value: "week", label: "CETTE SEMAINE" },
  { value: "all", label: "TOUT" },
];

const DayFilterTabs = ({ activeDay, onDayChange }) => {
  return (
    <nav className={styles.tabsContainer}>
      <ul className={styles.tabsList}>
        {DAYS.map((day) => (
          <li key={day.value}>
            <button
              className={`${styles.tabButton} ${activeDay === day.value ? styles.active : ""}`}
              onClick={() => onDayChange(day.value)}
            >
              {day.label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default DayFilterTabs;