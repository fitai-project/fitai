// components/OpeningHours.jsx
import styles from "./OpeningHours.module.css";
import iconMap from "../config/iconMap";

const DAYS = [
  { value: 1, label: "LUNDI" },
  { value: 2, label: "MARDI" },
  { value: 3, label: "MERCREDI" },
  { value: 4, label: "JEUDI" },
  { value: 5, label: "VENDREDI" },
  { value: 6, label: "SAMEDI" },
  { value: 0, label: "DIMANCHE" },
];

function OpeningHours({ value = {}, onChange }) {
  function toggleDay(day) {
    const newValue = { ...value };
    if (newValue[day]) {
      delete newValue[day];
    } else {
      newValue[day] = [{ start: "08:00", end: "18:00" }];
    }
    onChange(newValue);
  }

  function updateRange(day, index, field, val) {
    const newValue = { ...value };
    newValue[day][index][field] = val;
    onChange(newValue);
  }

  function addRange(day) {
    const newValue = { ...value };
    newValue[day] = [...newValue[day], { start: "08:00", end: "18:00" }];
    onChange(newValue);
  }

  function applyToAll() {
    const firstDay = Object.keys(value)[0];
    if (!firstDay) return;
    const template = value[firstDay];
    const newValue = {};
    Object.keys(value).forEach((day) => {
      newValue[day] = template.map((r) => ({ ...r }));
    });
    onChange(newValue);
  }

  function removeRange(day, index) {
    const newValue = { ...value };
    newValue[day] = newValue[day].filter((_, i) => i !== index);

    // Desactivate the day if there's no schedule time
    if (newValue[day].length === 0) {
      delete newValue[day]; // désactive complètement le jour
    }

    onChange(newValue);
  }

  return (
    <div className={styles.container}>
      <div className={styles.headerRow}>
        <span className={styles.label}>Horaires d'ouverture</span>
        <button type="button" className={styles.applyAll} onClick={applyToAll}>
          <span className={styles.btnIcon}>{iconMap.copyAll}</span>
          <span className={styles.btnContent}>Appliquer à tous</span>
        </button>
      </div>

      <div className={styles.daysCotnainer}>
        {DAYS.map((day) => (
          <div
            key={day.value}
            className={`${styles.dayRow} ${!value[day.value] ? styles.dayRowClosed : ""}`}
          >
            <label className={styles.dayCheckbox}>
              <input
                type="checkbox"
                className={styles.checkbox}
                checked={Boolean(value[day.value])}
                onChange={() => toggleDay(day.value)}
              />
              {day.label}
            </label>

            {value[day.value] ? (
              <div className={styles.rangesContainer}>
                {value[day.value].map((range, i) => (
                  <div key={i} className={styles.range}>
                    <input
                      type="time"
                      className={styles.rangeInput}
                      value={range.start}
                      onChange={(e) =>
                        updateRange(day.value, i, "start", e.target.value)
                      }
                    />
                    <span>/</span>
                    <input
                      type="time"
                      className={styles.rangeInput}
                      value={range.end}
                      onChange={(e) =>
                        updateRange(day.value, i, "end", e.target.value)
                      }
                    />

                    <button
                      className={styles.deleteBtn}
                      type="button"
                      onClick={() => removeRange(day.value, i)}
                    >
                      {iconMap.delete}
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  className={styles.addRange}
                  onClick={() => addRange(day.value)}
                >
                  + Plage
                </button>
              </div>
            ) : (
              <span className={styles.closedLabel}>Fermé</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default OpeningHours;
