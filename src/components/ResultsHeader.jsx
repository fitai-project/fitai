// 1. Correct CSS Module import
import styles from "./ResultsHeader.module.css";

// Sorting options
const SORT_OPTIONS = [
  { value: "", label: "Recommended" },
  { value: "rating_desc", label: "Les mieux notés" },
  { value: "price_asc", label: "Prix: du plus bas au plus élevé" },
  { value: "price_desc", label: "Prix: du plus élevé au plus bas" },
];

const ResultsHeader = ({
  resultCount = 0,
  location = "CASABLANCA",
  sortBy = "",
  onSortChange,
  itemLabel = "SALLES DE SPORTS",
}) => {
  return (
    <div className={styles.resultsHeader}>
      <div className={styles.resultsHeaderContainer}>
        <h2 className={styles.resultsHeaderTitle}>
          {resultCount} {itemLabel} {location.toUpperCase()}
        </h2>

        <div className={styles.resultsHeaderSort}>
          <span className={styles.resultsHeaderSortLabel}>TRIÉ PAR:</span>
          <div className={styles.resultsHeaderSortWrapper}>
            <select
              className={styles.resultsHeaderSortBtn}
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultsHeader;
