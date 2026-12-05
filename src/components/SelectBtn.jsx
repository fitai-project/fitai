import styles from "./SelectBtn.module.css";

function SelectBtn({ options, selectedValue, onChange }) {
  return (
    <div
      className={styles.radioGroup}
      role="radioGroup"
      aria-label="Choisissez votre rôle"
    >
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          role="radio"
          aria-checked={selectedValue === opt.value}
          className={selectedValue === opt.value ? "active" : ""}
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export default SelectBtn;
