import styles from "./TabsNav.module.css";

const TabsNav = ({ activeTab, onTabChange }) => {
  const tabs = ["APERÇU", "COACHS", "HORAIRES", "AVIS"];

  return (
    <nav className={styles.tabsContainer}>
      <ul className={styles.tabsList}>
        {tabs.map((tab) => (
          <li key={tab} className={styles.tabItem}>
            <button
              className={`${styles.tabButton} ${
                activeTab === tab ? styles.active : ""
              }`}
              onClick={() => onTabChange(tab)}
            >
              {tab}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default TabsNav;