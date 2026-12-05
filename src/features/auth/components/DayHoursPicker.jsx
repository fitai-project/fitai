import styles from "./DayHoursPicker.module.css";

const DAYS = [
  { key: "monday", label: "Lun" },
  { key: "tuesday", label: "Mar" },
  { key: "wednesday", label: "Mer" },
  { key: "thursday", label: "Jeu" },
  { key: "friday", label: "Ven" },
  { key: "saturday", label: "Sam" },
  { key: "sunday", label: "Dim" },
];

function DayHoursPicker({ value = {}, onChange }) {
  function toggleDay(dayKey) {
    const updated = { ...value };
    if (updated[dayKey]) {
      delete updated[dayKey];
    } else {
      updated[dayKey] = { start_time: "09:00", end_time: "18:00" };
    }
    onChange(updated);
  }

  function updateTime(dayKey, field, time) {
    onChange({
      ...value,
      [dayKey]: { ...value[dayKey], [field]: time },
    });
  }

  return (
    <div className={styles.container}>
      {DAYS.map((day) => (
        <div key={day.key} className={styles.dayRow}>
          <button
            type="button"
            className={`${styles.dayToggle} ${value[day.key] ? styles.active : ""}`}
            onClick={() => toggleDay(day.key)}
          >
            {day.label}
          </button>

          {value[day.key] && (
            <div className={styles.timeInputs}>
              <input
                type="time"
                value={value[day.key].start_time}
                onChange={(e) =>
                  updateTime(day.key, "start_time", e.target.value)
                }
                className={styles.timeInput}
              />
              <span>à</span>
              <input
                type="time"
                value={value[day.key].end_time}
                onChange={(e) =>
                  updateTime(day.key, "end_time", e.target.value)
                }
                className={styles.timeInput}
              />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default DayHoursPicker;
