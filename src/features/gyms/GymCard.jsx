import { Link } from "react-router-dom";
import { Heart, MapPin, Star, ArrowRight, BadgeCheck } from "lucide-react";
import styles from "./GymCard.module.css";

const GymCard = ({ gym, isFavorite, toggleFavorite, renderAmenityIcon }) => {
  return (
    <article className={styles.gymCard}>
      <div className={styles.gymCardImageContainer}>
        <img src={gym.image} alt={gym.name} className={styles.gymCardImage} />

        {gym.badge === "FREE TRIAL" && (
          <span
            className={`${styles.gymCardBadge} ${styles.gymCardBadgeTrial}`}
          >
            FREE TRIAL
          </span>
        )}
        {gym.badge === "PARTNER" && (
          <span
            className={`${styles.gymCardBadge} ${styles.gymCardBadgePartner}`}
          >
            <BadgeCheck size={14} /> PARTNER
          </span>
        )}

        <button
          className={styles.gymCardFavorite}
          onClick={toggleFavorite}
          aria-label="Toggle favorite"
        >
          <Heart
            size={22}
            className={
              isFavorite ? styles.gymCardHeartActive : styles.gymCardHeart
            }
            fill={isFavorite ? "currentColor" : "none"}
            strokeWidth={1.5}
          />
        </button>
      </div>

      <div className={styles.gymCardContent}>
        <div className={styles.gymCardHeader}>
          <h3 className={styles.gymCardTitle}>{gym.name}</h3>
          {gym.reviewCount > 0 && (
            <div className={styles.gymCardRating}>
              <Star
                size={14}
                fill="currentColor"
                className={styles.gymCardStar}
              />
              <span>{gym.rating}</span>
            </div>
          )}
        </div>

        <div className={styles.gymCardLocation}>
          <MapPin size={16} />
          <span>
            {gym.neighborhood}, {gym.city}
          </span>
        </div>

        <hr className={styles.gymCardDivider} />

        <div className={styles.gymCardAmenities}>
          {gym.amenities &&
            gym.amenities.map((amenity, index) => {
              if (renderAmenityIcon) {
                return renderAmenityIcon(amenity, index);
              }
              // Safe fallback rendering
              return (
                <span
                  key={index}
                  style={{
                    fontSize: "11px",
                    textTransform: "uppercase",
                    backgroundColor: "rgba(255,255,255,0.1)",
                    padding: "4px 8px",
                    borderRadius: "4px",
                  }}
                >
                  {amenity}
                </span>
              );
            })}
        </div>

        <div className={styles.gymCardFooter}>
          <div className={styles.gymCardPriceWrapper}>
            <span className={styles.gymCardPriceLabel}>À partir de</span>
            <span className={styles.gymCardPriceAmount}>
              {gym.priceFrom} MAD
            </span>
            <span className={styles.gymCardPricePeriod}>/mois</span>
          </div>
        </div>

        <Link
          to={`/gym/${gym.id}`}
          className={styles.gymCardActionBtn}
          style={{ textDecoration: "none" }}
        >
          <ArrowRight size={25} /> Voir les details
        </Link>
      </div>
    </article>
  );
};

export default GymCard;