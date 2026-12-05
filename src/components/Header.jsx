import styles from "./Header.module.css";

function Header({
  headerTitle = "",
  headerUsername = "",
  headerDetail = "",
  count,
  isAligned = false,
  className = "",
  style = {},
}) {
  return (
    <header
      className={`${styles.header} ${isAligned ? styles.flexRow : ""} ${className}`}
    >
      <div className={styles.titleRow}>
        <h2 className={styles.headerTitle} style={style}>
          {headerTitle}{" "}
          {headerUsername && (
            <span
              className={styles.headerUsername}
            >{` ${headerUsername}`}</span>
          )}
        </h2>
        {count !== undefined && (
          <span className={styles.countBadge}>{count}</span>
        )}
      </div>
      <span className={`${styles.subTitle} ${className}`}>{headerDetail}</span>
    </header>
  );
}

export default Header;
