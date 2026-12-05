import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import Button from "../../../components/Button";
import Spinner from "../../../components/Spinner";
import styles from "./BookingWidget.module.css";

const DAY_LABELS = ["Di", "Lu", "Ma", "Me", "Je", "Ve", "Sa"];

const dayNameToNumber = {
  sunday: 0,
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
};

function BookingWidget({
  providerId,
  coachName,
  pricePerSession,
  availabilities,
  setMessage,
}) {
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState(null);
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRequestSent, setIsRequestSent] = useState(false);

  const availableDays = new Set(
    availabilities.map((a) => dayNameToNumber[a.day_of_week]),
  );

  function getDaysInCurrentMonth() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const lastDay = new Date(year, month + 1, 0).getDate();
    return Array.from(
      { length: lastDay },
      (_, i) => new Date(year, month, i + 1),
    );
  }

  useEffect(() => {
    if (!selectedDate) return;

    async function fetchSlots() {
      setIsLoadingSlots(true);
      try {
        const dateStr = selectedDate.toISOString().split("T")[0];
        const res = await fetch(
          `http://localhost:5001/api/coaches/${providerId}/available-slots?date=${dateStr}`,
          { credentials: "include" },
        );
        const data = await res.json();
        setSlots(data.slots || []);
      } catch (err) {
        console.error(err);
        setSlots([]);
      } finally {
        setIsLoadingSlots(false);
      }
    }

    fetchSlots();
  }, [selectedDate, providerId]);

  async function handleBookingRequest() {
    if (!selectedDate || !selectedSlot) return;
    setIsSubmitting(true);
    setMessage({ type: "", text: "" });

    try {
      const res = await fetch("http://localhost:5001/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          id_coach: providerId,
          booking_date: selectedDate.toISOString().split("T")[0],
          start_time: selectedSlot.start_time,
          end_time: selectedSlot.end_time,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Erreur lors de la réservation");
      }

      // The widget itself becomes the confirmation — visible right where the
      // pratiquant is already looking, unlike a banner at the top of the page.
      setIsRequestSent(true);
      setTimeout(() => navigate("/my-reservations"), 2200);
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isRequestSent) {
    return (
      <div className={styles.widget}>
        <div className={styles.successState}>
          <CheckCircle2 size={48} className={styles.successIcon} />
          <p className={styles.successTitle}>Demande envoyée</p>
          <p className={styles.successText}>
            {coachName ? `${coachName} doit` : "Le coach doit"} confirmer
            votre créneau du{" "}
            {selectedDate?.toLocaleDateString("fr-FR", {
              day: "numeric",
              month: "short",
            })}{" "}
            à {selectedSlot?.start_time.slice(0, 5)}. Vous serez notifié dès
            sa réponse.
          </p>
          <Button
            variant="outline"
            shape="skewed"
            className={styles.successBtn}
            onClick={() => navigate("/my-reservations")}
          >
            Voir mes réservations
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.widget}>
      <h3 className={styles.title}>Réserver une séance</h3>

      <div className={styles.calendarGrid}>
        {DAY_LABELS.map((label) => (
          <span key={label} className={styles.dayLabel}>
            {label}
          </span>
        ))}
        {getDaysInCurrentMonth().map((date) => {
          const isAvailable = availableDays.has(date.getDay());
          const isSelected =
            selectedDate?.toDateString() === date.toDateString();
          const isPast = date < new Date().setHours(0, 0, 0, 0);

          return (
            <button
              key={date.toISOString()}
              type="button"
              disabled={!isAvailable || isPast}
              className={`${styles.dayCell} ${isSelected ? styles.selected : ""} ${!isAvailable || isPast ? styles.disabled : ""}`}
              onClick={() => {
                setSelectedDate(date);
                setSelectedSlot(null);
              }}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>

      {selectedDate && (
        <>
          <p className={styles.slotsLabel}>Créneaux disponibles</p>
          <div className={styles.slotsGrid}>
            {isLoadingSlots ? (
              <div className={`${styles.noSlots} ${styles.slotsLoading}`}>
                <Spinner size="sm" />
              </div>
            ) : slots.length === 0 ? (
              <p className={styles.noSlots}>Aucun créneau ce jour-là</p>
            ) : (
              slots.map((slot) => (
                <button
                  key={slot.start_time}
                  type="button"
                  disabled={slot.alreadyRequested}
                  className={`${styles.slot} ${selectedSlot?.start_time === slot.start_time ? styles.slotSelected : ""} ${slot.alreadyRequested ? styles.slotRequested : ""}`}
                  onClick={() => setSelectedSlot(slot)}
                >
                  {slot.start_time.slice(0, 5)}
                  {slot.alreadyRequested && (
                    <span className={styles.slotRequestedLabel}>
                      Demande envoyée
                    </span>
                  )}
                </button>
              ))
            )}
          </div>
        </>
      )}

      <div className={styles.totalRow}>
        <span>Total</span>
        <span className={styles.totalPrice}>{pricePerSession} MAD</span>
      </div>

      <Button
        variant="primary"
        shape="skewed-right"
        className={styles.confirmBtn}
        disabled={!selectedDate || !selectedSlot || isSubmitting}
        onClick={handleBookingRequest}
      >
        {isSubmitting ? (
          <Spinner size="sm" color="var(--secondary-color)" />
        ) : (
          "Envoyer la demande →"
        )}
      </Button>
    </div>
  );
}

export default BookingWidget;
