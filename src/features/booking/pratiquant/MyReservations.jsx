import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../../components/Navbar";
import Header from "../../../components/Header";
import Button from "../../../components/Button";
import Message from "../../../components/Message";
import PageLoader from "../../../components/PageLoader";
import Spinner from "../../../components/Spinner";
import ScheduleCard from "../../dashboard/components/ScheduleCard";
import StatusIndicator from "../../../components/StatusIndicator";
import iconMap from "../../../config/iconMap";
import { getAvatarUrl } from "../../../utils/getAvatarUrl";
import styles from "./MyReservations.module.css";
import { useAuth } from "../../../context/AuthContext";
import { getNavLinksForRole } from "../../../config/navLinksConfig";

const API_URL = "http://localhost:5001/api";

// Onglet principal : avec qui/quoi est la réservation. Les coachs et les
// salles ont des modèles différents (une demande coach doit être confirmée
// par le coach, une séance collective est confirmée dès la réservation), on
// ne les fusionne pas en une seule liste — juste sur la même page.
const TOP_TABS = [
  { key: "coach", label: "Coach" },
  { key: "gym", label: "Salle" },
];

const STATUS_TABS = [
  { key: "pending", label: "En attente" },
  { key: "confirmed", label: "Confirmées" },
  { key: "cancelled", label: "Annulées" },
];

const STATUS_META = {
  pending: { label: "En attente", color: "blue" },
  confirmed: { label: "Confirmée", color: "cyan" },
  cancelled: { label: "Annulée", color: "primary-color" },
};

function formatDate(dateValue) {
  return new Date(dateValue).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatTime(dateValue) {
  return new Date(dateValue).toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function MyReservations() {
  const { user } = useAuth();
  const [activeTopTab, setActiveTopTab] = useState("coach");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Coach bookings
  const [bookings, setBookings] = useState([]);
  const [activeStatusTab, setActiveStatusTab] = useState("pending");
  const [confirmingBookingId, setConfirmingBookingId] = useState(null);
  const [cancellingBookingId, setCancellingBookingId] = useState(null);

  // Gym class reservations
  const [classReservations, setClassReservations] = useState([]);
  const [confirmingClassId, setConfirmingClassId] = useState(null);
  const [cancellingClassId, setCancellingClassId] = useState(null);

  useEffect(() => {
    fetchAll();
  }, []);

  async function fetchAll() {
    setError("");
    try {
      const [bookingsRes, classesRes] = await Promise.all([
        fetch(`${API_URL}/pratiquant/bookings`, { credentials: "include" }),
        fetch(`${API_URL}/my-class-reservations`, { credentials: "include" }),
      ]);

      if (!bookingsRes.ok || !classesRes.ok) {
        throw new Error("Impossible de charger vos réservations");
      }

      setBookings(await bookingsRes.json());
      setClassReservations(await classesRes.json());
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleCancelBooking(id_booking) {
    setCancellingBookingId(id_booking);
    setError("");
    try {
      const res = await fetch(`${API_URL}/bookings/${id_booking}/cancel`, {
        method: "PUT",
        credentials: "include",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Erreur lors de l'annulation");
      }

      setBookings((prev) =>
        prev.map((b) =>
          b.id_booking === id_booking ? { ...b, status: "cancelled" } : b,
        ),
      );
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setCancellingBookingId(null);
      setConfirmingBookingId(null);
    }
  }

  async function handleCancelClass(idReservation) {
    setCancellingClassId(idReservation);
    setError("");
    try {
      const res = await fetch(
        `${API_URL}/class-reservations/${idReservation}/cancel`,
        { method: "PUT", credentials: "include" },
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Erreur lors de l'annulation");
      }

      // Cette page ne montre que les séances confirmées, on retire donc
      // directement la réservation annulée de la liste
      setClassReservations((prev) =>
        prev.filter((r) => r.idReservation !== idReservation),
      );
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setCancellingClassId(null);
      setConfirmingClassId(null);
    }
  }

  const filteredBookings = bookings.filter((b) => b.status === activeStatusTab);
  const pendingCount = bookings.filter((b) => b.status === "pending").length;

  if (isLoading) return <PageLoader />;

  return (
    <>
      <Navbar
        links={getNavLinksForRole(user?.role)}
        actionButton={
          <Link to="/login">
            <Button variant="primary" shape="cut-corner">
              SIGN IN
            </Button>
          </Link>
        }
      />

      <main className={`container ${styles.main}`}>
        <Header
          headerTitle="Mes réservations"
          headerDetail="Suivez et gérez vos séances avec vos coachs et vos salles."
        />

        <Message type="error" text={error} />

        <div className={styles.tabs}>
          {TOP_TABS.map((tab) => (
            <button
              key={tab.key}
              className={`${styles.tab} ${activeTopTab === tab.key ? styles.tabActive : ""}`}
              onClick={() => setActiveTopTab(tab.key)}
            >
              {tab.label}
              {tab.key === "coach" && pendingCount > 0 && (
                <span className={styles.tabBadge}>{pendingCount}</span>
              )}
            </button>
          ))}
        </div>

        {activeTopTab === "coach" ? (
          <>
            <div className={styles.subTabs}>
              {STATUS_TABS.map((tab) => (
                <button
                  key={tab.key}
                  className={`${styles.subTab} ${activeStatusTab === tab.key ? styles.subTabActive : ""}`}
                  onClick={() => setActiveStatusTab(tab.key)}
                >
                  {tab.label}
                  {tab.key === "pending" && pendingCount > 0 && (
                    <span className={styles.tabBadge}>{pendingCount}</span>
                  )}
                </button>
              ))}
            </div>

            <div className={styles.list}>
              {filteredBookings.length === 0 ? (
                <div className={styles.empty}>
                  <p>
                    Aucune réservation{" "}
                    {STATUS_TABS.find(
                      (t) => t.key === activeStatusTab,
                    )?.label.toLowerCase()}
                  </p>
                  <Link to="/coaches">
                    <Button
                      variant="outline"
                      shape="skewed"
                      className={styles.emptyCta}
                    >
                      Trouver un coach
                    </Button>
                  </Link>
                </div>
              ) : (
                filteredBookings.map((booking) => {
                  const meta =
                    STATUS_META[booking.status] ?? STATUS_META.pending;
                  const isCancellable =
                    booking.status === "pending" ||
                    booking.status === "confirmed";
                  const isConfirming =
                    confirmingBookingId === booking.id_booking;
                  const isCancelling =
                    cancellingBookingId === booking.id_booking;

                  return (
                    <ScheduleCard
                      key={booking.id_booking}
                      userProfile={getAvatarUrl(booking.coach_avatar, "coach")}
                      username={booking.coach_name}
                      scheduleTime={`${formatDate(booking.booking_date)} · ${booking.start_time.slice(0, 5)} - ${booking.end_time.slice(0, 5)}`}
                      isActive={booking.status === "confirmed"}
                      badge={
                        <StatusIndicator
                          color={meta.color}
                          className={styles.statusBadge}
                        >
                          <p>{meta.label}</p>
                        </StatusIndicator>
                      }
                      description={
                        booking.specialite?.length
                          ? `${booking.specialite.join(", ")}${
                              booking.price_per_session
                                ? ` · ${booking.price_per_session} MAD / séance`
                                : ""
                            }`
                          : booking.price_per_session
                            ? `${booking.price_per_session} MAD / séance`
                            : undefined
                      }
                    >
                      <Link to={`/coach/${booking.coach_id}`}>
                        <Button variant="outline" className={styles.customBtn}>
                          Voir profil
                        </Button>
                      </Link>

                      {isCancellable &&
                        (isConfirming ? (
                          <>
                            <span className={styles.confirmText}>
                              Confirmer ?
                            </span>
                            <Button
                              variant="primary"
                              shape="skewed-right"
                              className={styles.customBtn}
                              disabled={isCancelling}
                              onClick={() =>
                                handleCancelBooking(booking.id_booking)
                              }
                            >
                              {isCancelling ? (
                                <Spinner
                                  size="sm"
                                  color="var(--secondary-color)"
                                />
                              ) : (
                                "Oui, annuler"
                              )}
                            </Button>
                            <Button
                              variant="outline"
                              className={styles.customBtn}
                              disabled={isCancelling}
                              onClick={() => setConfirmingBookingId(null)}
                            >
                              Non
                            </Button>
                          </>
                        ) : (
                          <Button
                            variant="outline"
                            shape="skewed-left"
                            className={styles.customBtn}
                            onClick={() =>
                              setConfirmingBookingId(booking.id_booking)
                            }
                          >
                            {iconMap.close} Annuler
                          </Button>
                        ))}
                    </ScheduleCard>
                  );
                })
              )}
            </div>
          </>
        ) : (
          <div className={styles.list}>
            {classReservations.length === 0 ? (
              <div className={styles.empty}>
                <p>Aucune séance réservée</p>
                <Link to="/gyms">
                  <Button
                    variant="outline"
                    shape="skewed"
                    className={styles.emptyCta}
                  >
                    Explorer les salles
                  </Button>
                </Link>
              </div>
            ) : (
              classReservations.map((reservation) => {
                const isCancelling =
                  cancellingClassId === reservation.idReservation;
                const isConfirming =
                  confirmingClassId === reservation.idReservation;

                return (
                  <ScheduleCard
                    key={reservation.idReservation}
                    userProfile={getAvatarUrl(
                      reservation.coachAvatarUrl,
                      "coach",
                    )}
                    username={reservation.className}
                    scheduleTime={`${reservation.gymName} · ${formatDate(reservation.startTime)} · ${formatTime(reservation.startTime)} - ${formatTime(reservation.endTime)}`}
                    isActive={!reservation.isPast}
                    badge={
                      <StatusIndicator
                        color={reservation.isPast ? "primary-color" : "cyan"}
                        className={styles.statusBadge}
                      >
                        <p>{reservation.isPast ? "Terminée" : "À venir"}</p>
                      </StatusIndicator>
                    }
                    description={
                      reservation.coachName
                        ? `Coach : ${reservation.coachName}`
                        : undefined
                    }
                  >
                    <Link to={`/gym/${reservation.idGym}`}>
                      <Button variant="outline" className={styles.customBtn}>
                        Voir la salle
                      </Button>
                    </Link>

                    {!reservation.isPast &&
                      (isConfirming ? (
                        <>
                          <span className={styles.confirmText}>
                            Confirmer ?
                          </span>
                          <Button
                            variant="primary"
                            shape="skewed-right"
                            className={styles.customBtn}
                            disabled={isCancelling}
                            onClick={() =>
                              handleCancelClass(reservation.idReservation)
                            }
                          >
                            {isCancelling ? (
                              <Spinner
                                size="sm"
                                color="var(--secondary-color)"
                              />
                            ) : (
                              "Oui, annuler"
                            )}
                          </Button>
                          <Button
                            variant="outline"
                            className={styles.customBtn}
                            disabled={isCancelling}
                            onClick={() => setConfirmingClassId(null)}
                          >
                            Non
                          </Button>
                        </>
                      ) : (
                        <Button
                          variant="outline"
                          shape="skewed-left"
                          className={styles.customBtn}
                          onClick={() =>
                            setConfirmingClassId(reservation.idReservation)
                          }
                        >
                          {iconMap.close} Annuler
                        </Button>
                      ))}
                  </ScheduleCard>
                );
              })
            )}
          </div>
        )}
      </main>
    </>
  );
}

export default MyReservations;
