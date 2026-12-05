// src/components/home/Footer.jsx
import styles from "./Footer.module.css";

import WebsiteLogo from "../assets/AppLogo.png";

const Footer = () => {
  // Petite astuce : on utilise l'année en cours automatiquement
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles["footer"]}>
      <div className={styles["footer__container"]}>
        {/* Partie gauche : Logo et Tagline */}
        <div className={styles["footer__brand"]}>
          <h3 className={styles["footer__logo"]}>
            <img src={WebsiteLogo} />
          </h3>
          <p className={styles["footer__tagline"]}>
            La plateforme qui connecte pratiquants, coachs et salles de sport
            parout au Maroc.
          </p>
        </div>

        {/* Partie droite : Grille de liens */}
        <div className={styles["footer__links-grid"]}>
          <div className={styles["footer__column"]}>
            <h4 className={styles["footer__heading"]}>Réseau</h4>
            <a href="#casablanca"></a>
            <a href="#rabat">Rabat</a>
            <a href="#marrakech">Marrakech</a>
          </div>

          <div className={styles["footer__column"]}>
            <h4 className={styles["footer__heading"]}>PLATFORME</h4>
            <a href="#gyms">Pour les salles</a>
            <a href="#coaches">Pour les coachs</a>
            <a href="#api">Nous contacter</a>
          </div>

          <div className={styles["footer__column"]}>
            <h4 className={styles["footer__heading"]}>Réseau sociaux</h4>
            <a href="#instagram">Instagram</a>
            <a href="#twitter">X</a>
          </div>
        </div>
      </div>

      {/* Ligne du bas : Copyright et Légal */}
      <div className={styles["footer__bottom"]}>
        <p>© {currentYear} FitAI</p>
        <div className={styles["footer__legal"]}>
          <a href="#privacy">Confidentialité</a>
          <a href="#terms">Conditions</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
