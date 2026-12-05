import styles from "./EquipmentGrid.module.css";

const SPECIALITES = [
  { value: "musculation", label: "Musculation" },
  { value: "yoga", label: "Yoga" },
  { value: "boxe", label: "Boxe" },
  { value: "cardio", label: "Cardio" },
  { value: "pilates", label: "Pilates" },
];

function SpecialiteGrid({ value = [], onChange }) {
  function toggle(specialiteValue) {
    const newValue = value.includes(specialiteValue)
      ? value.filter((v) => v !== specialiteValue)
      : [...value, specialiteValue];
    onChange(newValue);
  }
  return (
    <div className={styles.grid}>
      {SPECIALITES.map((s) => (
        <button
          key={s.value}
          type="button"
          className={`${styles.item} ${value.includes(s.value) ? styles.selected : ""}`}
          onClick={() => toggle(s.value)}
        >
          <p className={styles.label}>{s.label}</p>
        </button>
      ))}
    </div>
  );
}

export default SpecialiteGrid;
