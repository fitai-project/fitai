import { X } from "lucide-react";
import styles from "./FiltersBar.module.css";

const RATING_OPTIONS = [
  { value: "rating:4", label: "4+ Stars" },
  { value: "rating:3", label: "3+ Stars" },
  { value: "rating:2", label: "2+ Stars" },
];

const formatFilterLabel = (filter) => {
  const [type, value] = filter.split(":");
  if (type === "price") {
    const [min, max] = value.split("-");
    return max === "plus" ? `${min}+ MAD` : `${min}-${max} MAD`;
  }
  if (type === "rating") return `${value}+ Stars`;
  return value; // city, amenity
};

const FiltersBar = ({
  activeFilters = [],
  onAddFilter,
  onRemoveFilter,
  onClearFilters,
  availableCities = [],
  priceRange = { min: 0, max: 0 },
  availableAmenities = [],
}) => {
  // Build 3 price buckets from the real min/max in the DB
  const priceBuckets = (() => {
    if (!priceRange.max || priceRange.max <= priceRange.min) return [];

    const range = priceRange.max - priceRange.min;
    const step = Math.ceil(range / 3);
    const b1 = priceRange.min + step;
    const b2 = priceRange.min + step * 2;

    return [
      {
        value: `price:${priceRange.min}-${b1}`,
        label: `${priceRange.min}-${b1} MAD`,
      },
      { value: `price:${b1}-${b2}`, label: `${b1}-${b2} MAD` },
      { value: `price:${b2}-plus`, label: `${b2}+ MAD` },
    ];
  })();

  const handleSelect = (e) => {
    if (e.target.value) {
      onAddFilter(e.target.value);
      e.target.value = "";
    }
  };

  return (
    <div className={styles.filtersBar}>
      <div className={styles.filtersBarContainer}>
        <div className={styles.filtersBarDropdowns}>
          <div className={styles.filtersBarSelectWrapper}>
            <select
              className={styles.filtersBarDropdownBtn}
              onChange={handleSelect}
            >
              <option value="">Ville</option>
              {availableCities.map((c) => (
                <option key={c} value={`city:${c}`}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.filtersBarSelectWrapper}>
            <select
              className={styles.filtersBarDropdownBtn}
              onChange={handleSelect}
            >
              <option value="">Fourchette de prix</option>
              {priceBuckets.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.filtersBarSelectWrapper}>
            <select
              className={styles.filtersBarDropdownBtn}
              onChange={handleSelect}
            >
              <option value="">Équipements</option>
              {availableAmenities.map((a) => (
                <option key={a} value={`amenity:${a}`}>
                  {a}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.filtersBarSelectWrapper}>
            <select
              className={styles.filtersBarDropdownBtn}
              onChange={handleSelect}
            >
              <option value="">Note</option>
              {RATING_OPTIONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {activeFilters.length > 0 && (
          <div className={styles.filtersBarActiveRow}>
            <div className={styles.filtersBarPills}>
              {activeFilters.map((filter) => (
                <span key={filter} className={styles.filtersBarPill}>
                  {formatFilterLabel(filter)}
                  <button
                    className={styles.filtersBarPillRemove}
                    onClick={() => onRemoveFilter(filter)}
                    aria-label={`Remove ${filter} filter`}
                  >
                    <X size={12} strokeWidth={3} />
                  </button>
                </span>
              ))}
            </div>
            <button
              className={styles.filtersBarClearBtn}
              onClick={onClearFilters}
            >
              CLEAR ALL FILTERS
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default FiltersBar;
