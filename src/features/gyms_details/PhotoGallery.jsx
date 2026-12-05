import { useState } from "react";
import { Heart, Images } from "lucide-react";
import styles from "./PhotoGallery.module.css";

const PhotoGallery = ({ photos, badge }) => {
  const [isFavorite, setIsFavorite] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);

  if (!photos || photos.length === 0) return null;

  const mainPhoto = photos[selectedIndex];

  const toggleFavorite = () => {
    setIsFavorite(!isFavorite);
  };

  return (
    <section className={styles.gallery}>
      <div className={styles.heroContainer}>
        <img src={mainPhoto} alt="Gym" className={styles.heroImage} />

        {badge && <div className={styles.badge}>{badge}</div>}

        <button
          className={styles.favoriteBtn}
          onClick={toggleFavorite}
          aria-label="Toggle favorite"
        >
          <Heart
            className={styles.heartIcon}
            fill={isFavorite ? "white" : "transparent"}
          />
        </button>

        {photos.length > 1 && (
          <div className={styles.photoCount}>
            <Images size={16} />
            <span>
              {selectedIndex + 1} / {photos.length}
            </span>
          </div>
        )}
      </div>

      {photos.length > 1 && (
        <div className={styles.thumbnailRow}>
          {photos.map((photo, index) => (
            <button
              key={index}
              className={`${styles.thumbnailBtn} ${
                index === selectedIndex ? styles.thumbnailActive : ""
              }`}
              onClick={() => setSelectedIndex(index)}
              aria-label={`View photo ${index + 1}`}
            >
              <img
                src={photo}
                alt={`Gym thumbnail ${index + 1}`}
                className={styles.thumbnailImage}
              />
            </button>
          ))}
        </div>
      )}
    </section>
  );
};

export default PhotoGallery;