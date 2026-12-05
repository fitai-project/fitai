// src/components/home/Hero.jsx
import React from "react";
import { Link } from "react-router-dom";
import Button from "../../components/Button";
import styles from "./Hero.module.css";

const Hero = () => {
  return (
    <section className={styles["hero"]}>
      <div className={styles["hero__overlay"]}></div>
      <div className={styles["hero__content"]}>
        <span className={styles["hero__badge"]}>LE RÉSEAU N°1 AU MAROC</span>

        <h1 className={styles["hero__title"]}>
          UNE PLATEFORME,
          <br />
          TOUTES VOS
          <br />
          SÉANCES.
        </h1>

        <p className={styles["hero__subtitle"]}>
          {" "}
          Trouvez et réservez des salles de sport et des coachs d'élite à
          Casablanca, Rabat, Marrakech et partout ailleurs.
        </p>

        <div className={styles["hero__actions"]}>
          {/* Utilisation de notre composant avec la forme "skewed" */}
          <Link to="/signup">
            <Button
              variant="primary"
              shape="skewed"
              className={styles.heroButton}
            >
              COMMENCER
            </Button>
          </Link>

          <Link to="/gyms">
            <Button
              variant="outline"
              shape="default"
              className={styles.heroButton}
            >
              DÉCOUVRIR
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Hero;
