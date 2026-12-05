import Button from "./Button";
import StatusIndicator from "./StatusIndicator";
import iconMap from "../config/iconMap";
import styles from "./BookingCard.module.css";
import { getAvatarUrl } from "../utils/getAvatarUrl";

const STATUS_META = {
  pending: { label: "En attente", color: "blue" },
  confirmed: { label: "Confirmée", color: "cyan" },
  cancelled: { label: "Annulée", color: "primary-color" },
};

function BookingCard({ booking, onAccept, onRefuse }) {
  const statusMeta = STATUS_META[booking.status] ?? STATUS_META.pending;
  const dateFormatted = new Date(booking.booking_date).toLocaleDateString(
    "fr-FR",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
    },
  );

  return (
    <div className={styles.card}>
      {booking.conflict && (
        <div className={styles.conflictAlert}>
          <span className={styles.conflictIcon}>{iconMap.warning}</span>
          <div>
            <p className={styles.conflictTitle}>Alerte de conflit</p>
            <p className={styles.conflictText}>
              Chevauchement avec la demande de {booking.conflict.withName} (
              {booking.conflict.time})
              {booking.conflict.count > 1 &&
                ` et ${booking.conflict.count - 1} autre(s)`}
              .
            </p>
          </div>
        </div>
      )}

      <div className={styles.header}>
        <img
          src={getAvatarUrl(booking.pratiquant_avatar, "pratiquant")}
          alt={booking.pratiquant_name}
          className={styles.avatar}
        />
        <div className={styles.headerData}>
          <p className={styles.name}>{booking.pratiquant_name}</p>
        </div>
        <StatusIndicator
          color={statusMeta.color}
          className={styles.statusBadge}
        >
          <p>{statusMeta.label}</p>
        </StatusIndicator>
      </div>

      <div className={styles.infoRow}>
        <div className={styles.infoItem}>
          <span className={styles.infoLabel}>{iconMap.calendar} DATE</span>
          <span className={styles.infoValue}>{dateFormatted}</span>
        </div>
        <div className={styles.infoItem}>
          <span className={styles.infoLabel}>{iconMap.hour} HEURE</span>
          <span className={styles.infoValue}>
            {booking.start_time.slice(0, 5)} - {booking.end_time.slice(0, 5)}
          </span>
        </div>
      </div>

      {booking.status === "pending" && (
        <div className={styles.actions}>
          <Button
            variant="primary"
            shape="skewed-right"
            className={styles.customBtn}
            onClick={onAccept}
          >
            {iconMap.check} Accepter
          </Button>
          <Button
            variant="outline"
            shape="skewed-left"
            className={styles.customBtn}
            onClick={onRefuse}
          >
            {iconMap.close} Refuser
          </Button>
        </div>
      )}
    </div>
  );
}

export default BookingCard;
