import Button from "../../components/Button";
import Navbar from "../../components/Navbar";
import ERROR_CONFIG from "../../config/errorsConfig";
import styles from "./Errors.module.css";

import image from "../../assets/B&W_athlete.png";
import { Link } from "react-router-dom";

function NotFound({ errNumber }) {
  const error = ERROR_CONFIG[errNumber] ?? ERROR_CONFIG[404];

  return (
    <div className={styles.pageWrapper}>
      <Navbar />

      <main className={`${styles.main} container`}>
        <div className={styles.errorGrid}>
          <div className={styles.leftColumn}>
            <div className={styles.errorContent}>
              <h1 className={styles.errNumber}>{errNumber}</h1>

              <h2 className={styles.errTitle}>{error.title}</h2>

              <p className={styles.description}>{error.message}</p>

              <div className={styles.btnContainer}>
                <Link to={"/dashboard"}>
                  <Button
                    variant="primary"
                    shape="cut-corner"
                    className={styles.customBtn}
                  >
                    ← Retour au tableau de bord
                  </Button>
                </Link>

                <Button variant="outline" className={styles.customBtn}>
                  Déconnexion
                </Button>
              </div>
            </div>
          </div>

          <div className={styles.rightColumn}>
            <div className={styles.imageFrame}>
              <img src={image} alt="Athlète en noir et blanc" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default NotFound;
