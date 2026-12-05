import styles from "./ImagePreview.module.css";

function ImagePreview({ imageSrc = "", onRemove }) {
  return (
    <div className={styles.imagePreview}>
      <img src={imageSrc} alt="Image du salle" className={styles.gymImg} />
      <span className={styles.closeBtn} onClick={onRemove}>
        &#10006;
      </span>
    </div>
  );
}

export default ImagePreview;
