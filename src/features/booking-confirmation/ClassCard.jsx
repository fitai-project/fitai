import { Clock, CheckCircle2 } from "lucide-react";
import styles from "./ClassCard.module.css";

const ClassCard = ({ classData, onBook }) => {
  const { name, coachName, startTime, endTime, durationMinutes, capacityTotal, capacityBooked, isBookedByCurrentUser } = classData;

  const isFull = capacityBooked >= capacityTotal && !isBookedByCurrentUser;
  const fillPercent = Math.min(100, Math.round((capacityBooked / capacityTotal) * 100));

  // Niveau de couleur de la barre : on prévient visuellement avant que ce soit complet
  const barLevel = fillPercent >= 100 ? styles.barFull : fillPercent >= 70 ? styles.barWarning : styles.barOk;

  return (
    <div className={`${styles.card} ${isFull ? styles.cardFull : ""}`}>
      <div className={styles.mainInfo}>
        <h3 className={styles.name}>{name}</h3>
        <div className={styles.meta}>
          {coachName && <span>{coachName}</span>}
          <span className={styles.timeRow}>
            <Clock size={14} /> {startTime} - {endTime} ({durationMinutes} min)
          </span>
        </div>
      </div>

      <div className={styles.capacityBlock}>
        <span className={styles.capacityLabel}>{capacityBooked} / {capacityTotal} places</span>
        <div className={styles.barTrack}>
          <div className={`${styles.barFill} ${barLevel}`} style={{ width: `${fillPercent}%` }} />
        </div>
      </div>

      {isBookedByCurrentUser ? (
        <button className={styles.bookedBtn} disabled>
          <CheckCircle2 size={16} /> RÉSERVÉ
        </button>
      ) : isFull ? (
        <button className={styles.fullBtn} disabled>
          COMPLET
        </button>
      ) : (
        <button className={styles.bookBtn} onClick={() => onBook(classData.id)}>
          RÉSERVER
        </button>
      )}
    </div>
  );
};

export default ClassCard;