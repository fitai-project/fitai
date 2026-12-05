import StarRating from "./StarRating";
import styles from "./ReviewCard.module.css";

function formatRelativeDate(dateString) {
  const diffDays = Math.floor((Date.now() - new Date(dateString)) / 86400000);
  if (diffDays < 7) return `Il y a ${diffDays} j`;
  if (diffDays < 30) return `Il y a ${Math.floor(diffDays / 7)} sem`;
  return `Il y a ${Math.floor(diffDays / 30)} mois`;
}

function ReviewCard({ reviewerName, rating, comment, date }) {
  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <p className={styles.name}>{reviewerName}</p>
        <span className={styles.date}>{formatRelativeDate(date)}</span>
      </div>
      <StarRating rating={rating} reviewCount={1} size="sm" />
      <p className={styles.comment}>"{comment}"</p>
    </div>
  );
}

export default ReviewCard;
