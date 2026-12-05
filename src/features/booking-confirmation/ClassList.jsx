import ClassCard from "./ClassCard";
import styles from "./ClassList.module.css";

const ClassList = ({ classes, isLoading, error, onBook }) => {
  if (isLoading) return <p className={styles.state}>Chargement...</p>;
  if (error) return <p className={styles.state}>{error}</p>;
  if (classes.length === 0) return <p className={styles.state}>Aucune séance prévue ce jour</p>;

  return (
    <div className={styles.list}>
      {classes.map((c) => (
        <ClassCard key={c.id} classData={c} onBook={onBook} />
      ))}
    </div>
  );
};

export default ClassList;