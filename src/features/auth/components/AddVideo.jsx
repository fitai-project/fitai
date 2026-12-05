import styles from "./AddVideo.module.css";
import { getYoutubeThumbnail } from "../../../utils/youtube";

function AddVideo({ videoPreviewIcon = "", videoUrl = "", children }) {
  const thumbnail = getYoutubeThumbnail(videoUrl);

  return (
    <div className={styles.AddVideoContainer}>
      <div className={styles.videoPreviewContainer}>
        {thumbnail ? (
          <img
            src={thumbnail}
            alt="Aperçu de la vidéo"
            className={styles.thumbnail}
          />
        ) : (
          <span className={styles.videoIcon}>{videoPreviewIcon}</span>
        )}
      </div>
      <div className={styles.urlContainer}>{children}</div>
    </div>
  );
}

export default AddVideo;
