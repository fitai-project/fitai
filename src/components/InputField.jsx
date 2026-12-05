import styles from "./InputField.module.css";
import iconMap from "../config/iconMap";
import { useState } from "react";

function InputField({
  label = "",
  inputType,
  idInput = "",
  nameInput = "",
  placeholder = "Enter your information here",
  icon,
  pattern,
  title,
  required = "",
  value,
  readOnly = false,
  disabled = false,
  multiline = false,
  showToggle = false,
  style,
  className = "",
  suffix,
  onChange,
  onBlur,
  children,
}) {
  const [showPassword, setHidePassword] = useState(false);

  const actualType =
    inputType === "password" && showPassword ? "text" : inputType;

  return (
    <div className={styles.container}>
      <div className={styles.labelCompound}>
        <label className="label" htmlFor={idInput}>
          {label}
        </label>
        {children}
      </div>
      <div className={`${styles.inputWrapper} ${className}`}>
        {icon && <span className={styles.icon}>{icon}</span>}
        {multiline ? (
          <textarea
            className={`${styles.input} ${icon ? styles.inputWithIcon : ""}`}
            placeholder={placeholder}
            id={idInput}
            name={nameInput}
            required={required}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            readOnly={readOnly}
            disabled={disabled}
            rows={4}
          />
        ) : (
          <input
            className={`${styles.input} ${icon ? styles.inputWithIcon : ""}`}
            type={actualType}
            placeholder={placeholder}
            id={idInput}
            name={nameInput}
            pattern={pattern}
            title={title}
            required={required}
            style={style}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            readOnly={readOnly}
            disabled={disabled}
          />
        )}

        {inputType === "password" && showToggle && (
          <button
            type="button"
            className={styles.togglePassword}
            onClick={() => setHidePassword((prev) => !prev)}
            tabIndex={-1}
          >
            {showPassword ? iconMap.eyeOff : iconMap.eye}
          </button>
        )}

        {suffix && <span className={styles.suffix}>{suffix}</span>}
      </div>
    </div>
  );
}

export default InputField;
