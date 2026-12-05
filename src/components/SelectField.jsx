import styles from "./SelectField.module.css";

function SelectField({ idInput, nameInput, label, options, value, onChange }) {
  return (
    <div className={styles.selectContainer}>
      <label className="label" htmlFor={idInput}>
        {label}
      </label>
      <select
        className={styles.select}
        id={idInput}
        name={nameInput}
        value={value}
        onChange={onChange}
      >
        <option value="">-- Sélectionnez --</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default SelectField;
