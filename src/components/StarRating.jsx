import iconMap from "../config/iconMap";
import styles from "./StarRating.module.css";

function StarRating({ rating, reviewCount, size = "md" }) {
  if (!reviewCount || reviewCount === 0) return null;

  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;

  return (
    <div className={`${styles.starRating} ${styles[size]}`}>
      <div className={styles.stars}>
        {Array.from({ length: 5 }).map((_, i) => {
          if (i < fullStars)
            return (
              <span key={i} className={styles.filled}>
                {iconMap.fillStar}
              </span>
            );
          if (i === fullStars && hasHalfStar)
            return (
              <span key={i} className={styles.half}>
                {iconMap.fillStar}
              </span>
            );
          return (
            <span key={i} className={styles.empty}>
              {iconMap.fillStar}
            </span>
          );
        })}
      </div>
      <span className={styles.text}>
        {rating} ({reviewCount} avis)
      </span>
    </div>
  );
}

export default StarRating;
