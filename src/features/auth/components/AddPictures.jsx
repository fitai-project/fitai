import styles from "./AddPictures.module.css";

function AddPictures({ addIcon = "", onUpload }) {
  function handleFileChange(e) {
    const file = e.target.files[0];
    if (file) onUpload(file);
  }

  return (
    <label className={styles.addPicturesContainer}>
      <input
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        onChange={handleFileChange}
      />
      <div className={styles.addImg}>{addIcon}</div>
      <p className={styles.title}>Ajouter</p>
    </label>
  );
}

export default AddPictures;
