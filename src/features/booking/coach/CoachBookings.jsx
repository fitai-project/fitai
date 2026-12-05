import { useEffect, useState } from "react";
import Navbar from "../../../components/Navbar";
import Header from "../../../components/Header";
import BookingCard from "../../../components/BookingCard";
import Button from "../../../components/Button";
import Message from "../../../components/Message";
import PageLoader from "../../../components/PageLoader";
import StatsCard from "../../../components/StatsCard";
import iconMap from "../../../config/iconMap";
import { Link } from "react-router-dom";
import styles from "./CoachBookings.module.css";
import { useAuth } from "../../../context/AuthContext";
import { getNavLinksForRole } from "../../../config/navLinksConfig";

const TABS = [
  { key: "pending", label: "En attente" },
  { key: "confirmed", label: "Confirmées" },
  { key: "cancelled", label: "Annulées" },
];

function groupByDate(bookings) {
  const groups = [];
  const indexByDate = new Map();

  // Bookings arrive pre-sorted by date/time from the API, so a single pass
  // keeps each date's sessions clustered together in that same order.
  for (const booking of bookings) {
    const key = booking.booking_date;
    if (!indexByDate.has(key)) {
      indexByDate.set(key, groups.length);
      groups.push({ date: key, items: [] });
    }
    groups[indexByDate.get(key)].items.push(booking);
  }

  return groups;
}

function formatDateGroup(dateValue) {
  const label = new Date(dateValue).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function CoachBookings() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [activeTab, setActiveTab] = useState("pending");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchBookings();
  }, []);

  async function fetchBookings() {
    setError("");
    try {
      const res = await fetch("http://localhost:5001/api/coach/bookings", {
        credentials: "include",
      });

      if (!res.ok) {
        throw new Error("Impossible de charger vos réservations");
      }

      const data = await res.json();
      setBookings(data);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleStatusChange(id_booking, status) {
    try {
      const res = await fetch(
        `http://localhost:5001/api/bookings/${id_booking}/status`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ status }),
        },
      );

      if (!res.ok) {
        throw new Error("Erreur lors de la mise à jour de la réservation");
      }

      fetchBookings();
    } catch (err) {
      console.error(err);
      setError(err.message);
    }
  }

  const pendingCount = bookings.filter((b) => b.status === "pending").length;
  const confirmedCount = bookings.filter(
    (b) => b.status === "confirmed",
  ).length;
  const cancelledCount = bookings.filter(
    (b) => b.status === "cancelled",
  ).length;

  const filteredBookings = bookings.filter((b) => b.status === activeTab);
  const dateGroups = groupByDate(filteredBookings);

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
          headerTitle="Gérer mes réservations"
          headerDetail="Gérez vos sessions d'entraînement et les demandes de vos athlètes."
        />

        <Message type="error" text={error} />

        <div className={styles.statsRow}>
          <StatsCard
            statsCardIcon={iconMap.hour}
            statsCardIndicator="En attente"
            statsCardTitle="Demandes à traiter"
            statsCardData={pendingCount}
          />
          <StatsCard
            statsCardIcon={iconMap.valid}
            statsCardIndicator="Confirmées"
            statsCardTitle="Séances à venir"
            statsCardData={confirmedCount}
          />
          <StatsCard
            statsCardIcon={iconMap.close}
            statsCardIndicator="Annulées"
            statsCardTitle="Refusées ou annulées"
            statsCardData={cancelledCount}
          />
        </div>

        <div className={styles.tabs}>
          {TABS.map((tab) => (
            <button
              key={tab.key}
              className={`${styles.tab} ${activeTab === tab.key ? styles.tabActive : ""}`}
              onClick={() => setActiveTab(tab.key)}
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
              <span className={styles.emptyIcon}>{iconMap.reservation}</span>
              <p>
                Aucune réservation{" "}
                {TABS.find((t) => t.key === activeTab)?.label.toLowerCase()}
              </p>
            </div>
          ) : (
            dateGroups.map(({ date, items }) => (
              <div key={date} className={styles.dateGroup}>
                <p className={styles.dateGroupLabel}>
                  {formatDateGroup(date)}
                </p>
                <div className={styles.dateGroupList}>
                  {items.map((booking) => (
                    <BookingCard
                      key={booking.id_booking}
                      booking={booking}
                      onAccept={() =>
                        handleStatusChange(booking.id_booking, "confirmed")
                      }
                      onRefuse={() =>
                        handleStatusChange(booking.id_booking, "cancelled")
                      }
                    />
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </>
  );
}

export default CoachBookings;