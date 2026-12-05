import styles from "./GymGrid.module.css";
import GymCard from "./GymCard";

const GymGrid = ({ gyms, favoriteIds, onToggleFavorite }) => {
  if (!gyms || gyms.length === 0) {
    return (
      <div className={styles.gymGridEmpty}>
        <p>No gyms match your filters. Try adjusting your search criteria.</p>
      </div>
    );
  }

  return (
    <section className={styles.gymGrid}>
      {gyms.map((gym) => (
        <GymCard
          key={gym.id}
          gym={gym}
          isFavorite={favoriteIds.has(gym.id)}
          toggleFavorite={() => onToggleFavorite(gym.id)}
        />
      ))}
    </section>
  );
};

export default GymGrid;
