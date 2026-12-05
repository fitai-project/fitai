import styles from "./Button.module.css";

function Button({
  children,
  variant = "primary",
  shape = "default",
  className = "",
  ...props
}) {
  const btnClass = [
    styles.btn,
    styles[`btn--${variant}`],
    styles[`btn--shape-${shape}`],
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button className={btnClass} {...props}>
      {children}
    </button>
  );
}

export default Button;