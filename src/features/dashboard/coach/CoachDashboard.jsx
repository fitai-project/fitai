import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../../components/Navbar";
import Header from "../../../components/Header";
import Button from "../../../components/Button";
import Message from "../../../components/Message";
import PageLoader from "../../../components/PageLoader";
import StatsCard from "../../../components/StatsCard";
import BookingCard from "../../../components/BookingCard";
import ReviewCard from "../../../components/ReviewCard";
import StatusIndicator from "../../../components/StatusIndicator";
import { getAvatarUrl } from "../../../utils/getAvatarUrl";
import iconMap from "../../../config/iconMap";
import ScheduleCard from "../components/ScheduleCard";
import QuickActionsPanel from "../components/QuickAction";
import ProfileCompletionBanner from "../components/ProfileCompletionBanner";
import { getNavLinksForRole } from "../../../config/navLinksConfig";
import styles from "./CoachDashboard.module.css";

const API_URL = "http://localhost:5001/api";

function formatSessionTime(booking) {
  const date = new Date(booking.booking_date);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  let dayLabel;
  if (date.toDateString() === today.toDateString()) {
    dayLabel = "Aujourd'hui";
  } else if (date.toDateString() === tomorrow.toDateString()) {
    dayLabel = "Demain";
  } else {
    dayLabel = date.toLocaleDateString("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "short",
    });
  }

  return `${dayLabel}, ${booking.start_time.slice(0, 5)} - ${booking.end_time.slice(0, 5)}`;
}

function CoachDashboard() {
  const [profile, setProfile] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [reviewStats, setReviewStats] = useState({
    rating: 0,
    reviewCount: 0,
    reviews: [],
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDashboard();
  }, []);

  async function fetchDashboard() {
    setError("");
    try {
      const [profileRes, bookingsRes, reviewsRes] = await Promise.all([
        fetch(`${API_URL}/user/profile`, { credentials: "include" }),
        fetch(`${API_URL}/coach/bookings`, { credentials: "include" }),
        fetch(`${API_URL}/user/coach/reviews`, { credentials: "include" }),
      ]);

      if (!profileRes.ok || !bookingsRes.ok || !reviewsRes.ok) {
        throw new Error("Impossible de charger votre tableau de bord");
      }

      setProfile(await profileRes.json());
      setBookings(await bookingsRes.json());
      setReviewStats(await reviewsRes.json());
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleStatusChange(id_booking, status) {
    try {
      const res = await fetch(`${API_URL}/bookings/${id_booking}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status }),
      });

      if (!res.ok) {
        throw new Error("Erreur lors de la mise à jour de la réservation");
      }

      fetchDashboard();
    } catch (err) {
      console.error(err);
      setError(err.message);
    }
  }

  if (isLoading) return <PageLoader />;
  if (!profile) return <p>Erreur de chargement</p>;

  const todayStr = new Date().toISOString().split("T")[0];
  const pendingBookings = bookings.filter((b) => b.status === "pending");
  const upcomingConfirmed = bookings
    .filter(
      (b) => b.status === "confirmed" && b.booking_date.slice(0, 10) >= todayStr,
    )
    .slice(0, 3);

  return (
    <>
      <Navbar
        links={getNavLinksForRole(profile.role)}
        actionButton={
          <Link to="/login">
            <Button variant="primary" shape="cut-corner">
              SIGN IN
            </Button>
          </Link>
        }
      />

      <main className="container main">
        <Header
          headerTitle="Bonjour,"
          headerUsername={profile.full_name}
          headerDetail="Voici un aperçu de votre activité aujourd'hui."
        />

        <ProfileCompletionBanner
          percentage={profile.completion_percentage}
          isSearchable={profile.is_searchable}
          role={profile.role}
        />
        <Message type="error" text={error} />

        <div className={styles.statsGrid}>
          <StatsCard
            statsCardIcon={iconMap.hour}
            statsCardIndicator="En attente"
            statsCardTitle="Demandes à traiter"
            statsCardData={pendingBookings.length}
          />
          <StatsCard
            statsCardIcon={iconMap.valid}
            statsCardIndicator="À venir"
            statsCardTitle="Séances confirmées"
            statsCardData={upcomingConfirmed.length}
          />
          <StatsCard
            statsCardIcon={iconMap.fillStar}
            statsCardIndicator="Note moyenne"
            statsCardTitle={`${reviewStats.reviewCount} avis`}
            statsCardData={reviewStats.reviewCount ? reviewStats.rating : "—"}
          />
          <StatsCard
            statsCardIcon={iconMap.wallet}
            statsCardIndicator="Tarif actuel"
            statsCardTitle="Par séance"
            statsCardData={
              profile.price_per_session
                ? `${profile.price_per_session} MAD`
                : "—"
            }
          />
        </div>

        <div className={styles.layoutGrid}>
          <div className={styles.mainColumn}>
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Aujourd'hui &amp; à venir</h2>
              {upcomingConfirmed.length === 0 ? (
                <p className={styles.emptyText}>
                  Aucune séance confirmée à venir.
                </p>
              ) : (
                <div className={styles.list}>
                  {upcomingConfirmed.map((booking) => (
                    <ScheduleCard
                      key={booking.id_booking}
                      userProfile={getAvatarUrl(
                        booking.pratiquant_avatar,
                        "pratiquant",
                      )}
                      username={booking.pratiquant_name}
                      scheduleTime={formatSessionTime(booking)}
                      isActive
                      badge={
                        <StatusIndicator
                          color="cyan"
                          className={styles.statusBadge}
                        >
                          <p>Confirmée</p>
                        </StatusIndicator>
                      }
                    />
                  ))}
                </div>
              )}
            </section>

            <section className={styles.section}>
              <div className={styles.sectionHeaderRow}>
                <h2 className={styles.sectionTitle}>Demandes en attente</h2>
                <Link to="/my-bookings" className={styles.viewAllLink}>
                  Voir tout →
                </Link>
              </div>
              {pendingBookings.length === 0 ? (
                <p className={styles.emptyText}>Aucune demande en attente.</p>
              ) : (
                <div className={styles.list}>
                  {pendingBookings.slice(0, 2).map((booking) => (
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
              )}
            </section>
          </div>

          <div className={styles.sidebar}>
            <div className={styles.profileCard}>
              <div className={styles.profileCardHeader}>
                <img
                  src={getAvatarUrl(profile.avatar_url, "coach")}
                  alt={profile.full_name}
                  className={styles.profileAvatar}
                />
                <div>
                  <p className={styles.profileName}>{profile.full_name}</p>
                  {profile.city && (
                    <span className={styles.profileCity}>{profile.city}</span>
                  )}
                </div>
              </div>

              {profile.specialite?.length > 0 && (
                <div className={styles.tagRow}>
                  {profile.specialite.map((s) => (
                    <span key={s} className={styles.tag}>
                      {s}
                    </span>
                  ))}
                </div>
              )}

              <div className={styles.profileCardRow}>
                <span className={styles.profileCardLabel}>Tarif</span>
                <span className={styles.profileCardPrice}>
                  {profile.price_per_session
                    ? `${profile.price_per_session} MAD`
                    : "Non défini"}
                </span>
              </div>

              <div className={styles.availabilityRow}>
                <span
                  className={
                    profile.has_availabilities ? styles.dotOk : styles.dotWarn
                  }
                />
                <span>
                  {profile.has_availabilities
                    ? "Disponibilités définies"
                    : "Disponibilités à définir"}
                </span>
              </div>
            </div>

            <div className={styles.sidebarSection}>
              <h2 className={styles.sectionTitleSm}>Avis récents</h2>
              {reviewStats.reviews.length === 0 ? (
                <p className={styles.emptyText}>Pas encore d'avis.</p>
              ) : (
                <div className={styles.list}>
                  {reviewStats.reviews.map((review, i) => (
                    <ReviewCard
                      key={i}
                      reviewerName={review.reviewer_name}
                      rating={review.rating}
                      comment={review.comment}
                      date={review.created_at}
                    />
                  ))}
                </div>
              )}
            </div>

            <QuickActionsPanel
              actions={[
                {
                  id: "profile",
                  label: "Modifier mon profil",
                  icon: iconMap.settings,
                  href: "/profile",
                },
                {
                  id: "dispos",
                  label: "Définir mes disponibilités",
                  icon: iconMap.calendar,
                  href: "/profile",
                },
                {
                  id: "reservations",
                  label: "Gérer mes réservations",
                  icon: iconMap.reservation,
                  href: "/my-bookings",
                },
              ]}
            />
          </div>
        </div>
      </main>
    </>
  );
}

export default CoachDashboard;
