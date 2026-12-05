import styles from "./LocationsSection.module.css";

const LocationsSection = () => {
  return (
    <section className={styles["locations"]}>
      <div className={styles["locations__container"]}>
        {/* Colonne de gauche : Texte */}
        <div className={styles["locations__content"]}>
          <h2 className={styles["locations__title"]}>
            Présent partout
            <br />
            <span className={styles["locations__title--highlight"]}>
              au maroc
            </span>
          </h2>

          <p className={styles["locations__desc"]}>
            Nous sélectionnons uniquement des partenaires répondant à nos
            standards d'excellence. Équipements de qualité, coachs certifiés et
            suivi personnalisé dans chaque établissement.
          </p>

          <ul className={styles["locations__list"]}>
            <li>CASABLANCA</li>
            <li>RABAT</li>
            <li>MARRAKECH</li>
          </ul>
        </div>

        {/* Colonne de droite : Visuel/Carte */}
        <div className={styles["locations__visual"]}>
          <div className={styles["locations__map-wrapper"]}>
            {/* Remplace l'URL de src par le chemin de ta vraie image plus tard */}
            <img
              src="src/assets/map_fitai.png"
              alt="Carte des emplacements au Maroc"
              className={styles["locations__map-image"]}
            />
            <span className={styles["locations__badge"]}>
              60+ SALLES
              <br />
              PARTENAIRES
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LocationsSection;
