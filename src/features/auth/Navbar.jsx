import AppLogo from "../../assets/AppLogo.png";
import styles from "./Navbar.module.css";

function Navbar() {
  return (
    <div className={styles.navbar}>
      <div className={styles.navbarContainer}>
        <img src={AppLogo} alt="AppLogo" />
      </div>
    </div>
  );
}

export default Navbar;
