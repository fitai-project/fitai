// components/EquipmentGrid.jsx
import { useState } from "react";
import styles from "./EquipmentGrid.module.css";
import iconMap from "../config/iconMap";

function EquipmentGrid({ options, value = [], onChange }) {
  const [isAdding, setIsAdding] = useState(false);
  const [customInput, setCustomInput] = useState("");

  function toggle(equipmentValue) {
    const newValue = value.includes(equipmentValue)
      ? value.filter((v) => v !== equipmentValue)
      : [...value, equipmentValue];
    onChange(newValue);
  }

  function confirmCustomEquipment() {
    const trimmed = customInput.trim();
    if (!trimmed) {
      setIsAdding(false);
      return;
    }
    if (!value.includes(trimmed)) {
      onChange([...value, trimmed]);
    }
    setCustomInput("");
    setIsAdding(false);
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") {
      e.preventDefault();
      confirmCustomEquipment();
    }
    if (e.key === "Escape") {
      setCustomInput("");
      setIsAdding(false);
    }
  }

  const predefinedValues = options.map((o) => o.value);
  const customEquipments = value.filter((v) => !predefinedValues.includes(v));

  return (
    <div className={styles.grid}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={`${styles.item} ${value.includes(option.value) ? styles.selected : ""}`}
          onClick={() => toggle(option.value)}
        >
          <span className={styles.icon}>{option.icon}</span>
          <p className={styles.label}>{option.label}</p>
        </button>
      ))}

      {customEquipments.map((custom) => (
        <button
          key={custom}
          type="button"
          className={`${styles.item} ${styles.selected}`}
          onClick={() => toggle(custom)}
        >
          <span className={styles.icon}>{iconMap.tag}</span>
          <p className={styles.label}>{custom.toUpperCase()}</p>
        </button>
      ))}

      {isAdding ? (
        <div className={styles.customInputCard}>
          <input
            type="text"
            autoFocus
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={confirmCustomEquipment}
            placeholder="Nom de l'équipement..."
            className={styles.customInput}
          />
        </div>
      ) : (
        <button
          type="button"
          className={styles.addCard}
          onClick={() => setIsAdding(true)}
        >
          <span className={styles.icon}>{iconMap.add}</span>
          <p className={styles.label}>AUTRE</p>
          <p className={styles.subtitle}>Ajouter un équipement...</p>
        </button>
      )}
    </div>
  );
}

export default EquipmentGrid;
