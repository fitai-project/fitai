import { MapPin, Star, ArrowRight, Award, Heart } from "lucide-react";
import styles from "./CoachCard.module.css";
import { Link } from "react-router-dom";
import Button from "../../components/Button";
import { getAvatarUrl } from "../../utils/getAvatarUrl";

const CoachCard = ({ coach, isFavorite, toggleFavorite }) => {
  return (
    <article className={styles.gymCard}>
      <div className={styles.gymCardImageContainer}>
        <img
          src={getAvatarUrl(coach.avatar_url, "coach")}
          alt={coach.name}
          className={styles.gymCardImage}
        />

        {toggleFavorite && (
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
        )}
      </div>

      <div className={styles.gymCardContent}>
        <div className={styles.gymCardHeader}>
          <h3 className={styles.gymCardTitle}>{coach.name}</h3>
          {coach.reviewCount > 0 && (
            <div className={styles.gymCardRating}>
              <Star
                size={14}
                fill="currentColor"
                className={styles.gymCardStar}
              />
              <span>{coach.rating}</span>
            </div>
          )}
        </div>

        <div className={styles.gymCardLocation}>
          <MapPin size={16} />
          <span>{coach.city}</span>
        </div>

        <hr className={styles.gymCardDivider} />

        <div className={styles.gymCardAmenities}>
          {coach.specialite &&
            coach.specialite.map((spec, index) => (
              <span key={index} className={styles.specialtyTag}>
                <Award size={18} /> {spec}
              </span>
            ))}
        </div>

        <div className={styles.gymCardFooter}>
          <div className={styles.gymCardPriceWrapper}>
            <span className={styles.gymCardPriceLabel}> à partir de</span>
            <span className={styles.gymCardPriceAmount}>
              {coach.pricePerSession} MAD
            </span>
            <span className={styles.gymCardPricePeriod}>/séance</span>
          </div>
        </div>

        <Link
          to={`/coach/${coach.id}`}
          className={styles.gymCardActionBtn}
          style={{ textDecoration: "none" }}
        >
          <ArrowRight size={25} /> Voir le profil
        </Link>
      </div>
    </article>
  );
};

export default CoachCard;
