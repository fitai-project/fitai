import { Star, MapPin } from "lucide-react";
import styles from "./GymHeader.module.css";

const GymHeader = ({ 
  name, 
  rating, 
  reviewCount, 
  city, 
  distanceKm, 
  fullAddress, 
  amenityTags 
}) => {
  // On affiche seulement les 3 premiers tags sur mobile pour économiser l'espace
  const visibleTagsMobile = amenityTags.slice(0, 3);
  const remainingTagsCount = amenityTags.length - 3;

  const handleReviewClick = () => {
    // TODO: implémenter le scroll vers la section Avis une fois la mise en page finalisée
    console.log("Scroll vers les avis...");
  };

  return (
    <header className={styles.header}>
      <h1 className={styles.title}>{name}</h1>
      
      <div className={styles.statsRow}>
        <div className={styles.ratingWrapper}>
          <Star className={styles.starIcon} fill="var(--color-accent)" />
          <span className={styles.rating}>{rating}</span>
          <button className={styles.reviewLink} onClick={handleReviewClick}>
            ({reviewCount} avis)
          </button>
        </div>
        
        <span className={styles.separator}>•</span>
        
        <div className={styles.locationWrapper}>
          <MapPin className={styles.pinIcon} />
          {/* On bascule entre ces deux spans via les media queries CSS */}
          <span className={styles.locationDesktop}>{city}</span>
          {/* distanceKm n'est pas encore renvoyé par le backend, on masque
              plutôt que d'afficher "à undefined km" */}
          {distanceKm && (
            <span className={styles.locationMobile}>à {distanceKm} km</span>
          )}
        </div>
      </div>

      {/* Masqué sur mobile, affiché sur desktop via CSS */}
      <div className={styles.fullAddressRow}>
        <MapPin className={styles.pinIconSmall} />
        <span>{fullAddress}</span>
      </div>

      <div className={styles.tagsContainer}>
        {/* Vue desktop : affiche tous les tags */}
        <div className={styles.tagsDesktop}>
          {amenityTags.map((tag, index) => (
            <span key={`desktop-${index}`} className={styles.tag}>{tag}</span>
          ))}
        </div>

        {/* Vue mobile : affiche 3 tags max et un bouton pour le reste */}
        <div className={styles.tagsMobile}>
          {visibleTagsMobile.map((tag, index) => (
            <span key={`mobile-${index}`} className={styles.tag}>{tag}</span>
          ))}
          {remainingTagsCount > 0 && (
            <button className={styles.tagMore}>
              + {remainingTagsCount} DE PLUS
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default GymHeader;
