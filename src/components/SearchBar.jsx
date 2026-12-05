import { Search, List, Map } from "lucide-react";
// 1. Correct CSS Module import
import styles from "./SearchBar.module.css";

const SearchBar = ({
  searchQuery,
  onSearchChange,
  viewMode = "list",
  onViewChange,
}) => {
  return (
    // 2. Strict camelCase class names applied throughout
    <div className={styles.searchBar}>
      {/* Search Input Section */}
      <div className={styles.searchBarInputWrapper}>
        <Search className={styles.searchBarIcon} size={20} />
        <input
          type="text"
          className={styles.searchBarInput}
          placeholder="Rechercher par nom de salle de sport, ville ou quartier"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      {/* View Toggle Section */}
      <div className={styles.searchBarToggle}>
        <button
          className={`${styles.searchBarToggleBtn} ${viewMode === "list" ? styles.searchBarToggleBtnActive : ""}`}
          onClick={() => onViewChange("list")}
        >
          <List size={16} />
          Vue de liste
        </button>

        <button
          className={`${styles.searchBarToggleBtn} ${viewMode === "map" ? styles.searchBarToggleBtnActive : ""}`}
          onClick={() => onViewChange("map")}
        >
          <Map size={16} />
          Vue cartographique
        </button>
      </div>
    </div>
  );
};

export default SearchBar;
