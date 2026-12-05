import { Waves, Thermometer, Dumbbell, Activity, MapPin } from "lucide-react";
import { getYoutubeEmbedUrl } from "../../utils/youtube";
import styles from "./OverviewSection.module.css";

// map simple pour lier le texte du mock aux icônes lucide-react
const getIcon = (iconName) => {
  switch (iconName?.toLowerCase()) {
    case "pool": return <Waves size={24} />;
    case "sauna": return <Thermometer size={24} />;
    case "weights": return <Dumbbell size={24} />;
    default: return <Activity size={24} />;
  }
};

const OverviewSection = ({ description, videoUrl, facilities, location }) => {
  const embedUrl = getYoutubeEmbedUrl(videoUrl);

  return (
    <div className={styles.container}>
      {description && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>À PROPOS DE LA SALLE</h2>
          <p className={styles.description}>{description}</p>
          <button className={styles.readMoreMobile}>LIRE LE MANIFESTE COMPLET</button>
        </section>
      )}

      {embedUrl && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>VIDÉO</h2>
          <div className={styles.videoContainer}>
            <iframe
              src={embedUrl}
              title="Vidéo de présentation de la salle"
              className={styles.video}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </section>
      )}

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>ÉQUIPEMENTS & INSTALLATIONS</h2>
        <div className={styles.facilitiesGrid}>
          {facilities.map((item, index) => (
            <div key={index} className={styles.facilityCard}>
              <div className={styles.iconWrapper}>
                {getIcon(item.icon)}
              </div>
              <span className={styles.facilityLabel}>{item.label}</span>
            </div>
          ))}
        </div>
      </section>

      {location?.shortAddress && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>LOCALISATION</h2>
          <div className={styles.addressCard}>
            <MapPin size={22} className={styles.addressIcon} />
            <span className={styles.addressText}>{location.shortAddress}</span>
          </div>
        </section>
      )}
    </div>
  );
};

export default OverviewSection;