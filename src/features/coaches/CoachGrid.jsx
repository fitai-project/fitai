import CoachCard from "./CoachCard";
import styles from "./CoachGrid.module.css";

function CoachGrid({ coaches, favoriteIds, onToggleFavorite }) {
  if (coaches.length === 0) {
    return (
      <p className={styles.empty}>
        Aucun coach ne correspond à votre recherche
      </p>
    );
  }

  return (
    <div className={styles.grid}>
      {coaches.map((coach) => (
        <CoachCard
          key={coach.id}
          coach={coach}
          isFavorite={favoriteIds?.has(coach.id)}
          toggleFavorite={
            onToggleFavorite ? () => onToggleFavorite(coach.id) : undefined
          }
        />
      ))}
    </div>
  );
}

export default CoachGrid;
