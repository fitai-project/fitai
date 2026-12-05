import { useState } from "react";
import styles from "./FiltersBar.module.css";

const SPECIALTY_LABELS = {
  musculation: "Musculation",
  yoga: "Yoga",
  boxe: "Boxe",
  cardio: "Cardio",
  pilates: "Pilates",
  autre: "Autre",
};

function FiltersBar({
  activeFilters,
  onAddFilter,
  onRemoveFilter,
  onClearFilters,
  availableCities = [],
  priceRange = { min: 0, max: 0 },
  availableSpecialties = [],
}) {
  const [showCityDropdown, setShowCityDropdown] = useState(false);
  const [showSpecialtyDropdown, setShowSpecialtyDropdown] = useState(false);

  function isActive(filter) {
    return activeFilters.includes(filter);
  }

  return (
    <div className={styles.filtersBar}>
      <div className={styles.filtersBarContainer}>
        <div className={styles.filtersBarDropdowns}>
          <div className={styles.filtersBarSelectWrapper}>
            <button
              className={styles.filtersBarDropdownBtn}
              onClick={() => {
                setShowCityDropdown((prev) => !prev);

                setShowSpecialtyDropdown(false);
              }}
            >
              Ville
            </button>
            {showCityDropdown && (
              <div className={styles.filtersBarDropdownMenu}>
                {availableCities.map((city) => (
                  <button
                    key={city}
                    className={styles.filtersBarDropdownBtn}
                    onClick={() => {
                      onAddFilter(`city:${city}`);
                      setShowCityDropdown(false);
                    }}
                  >
                    {city}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className={styles.filtersBarSelectWrapper}>
            <button
              className={styles.filtersBarDropdownBtn}
              onClick={() => {
                setShowSpecialtyDropdown((prev) => !prev);

                setShowCityDropdown(false);
              }}
            >
              Spécialité
            </button>
            {showSpecialtyDropdown && (
              <div className={styles.filtersBarDropdownMenu}>
                {availableSpecialties.map((spec) => (
                  <button
                    key={spec}
                    className={styles.filtersBarDropdownBtn}
                    onClick={() => {
                      onAddFilter(`specialty:${spec}`);
                      setShowSpecialtyDropdown(false);
                    }}
                  >
                    {SPECIALTY_LABELS[spec] || spec}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {activeFilters.length > 0 && (
          <div className={styles.filtersBarActiveRow}>
            <div className={styles.filtersBarPills}>
              {activeFilters.map((filter) => (
                <span key={filter} className={styles.filtersBarPill}>
                  {filter.split(":")[1]}
                  <button
                    className={styles.filtersBarPillRemove}
                    onClick={() => onRemoveFilter(filter)}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            <button
              className={styles.filtersBarClearBtn}
              onClick={onClearFilters}
            >
              Tout effacer
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default FiltersBar;
