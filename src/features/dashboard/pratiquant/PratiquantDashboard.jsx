import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import Navbar from "../../../components/Navbar";
import Header from "../../../components/Header";
import Button from "../../../components/Button";
import Message from "../../../components/Message";
import PageLoader from "../../../components/PageLoader";
import StatsCard from "../../../components/StatsCard";
import StatusIndicator from "../../../components/StatusIndicator";
import ProfileCompletionBanner from "../components/ProfileCompletionBanner";
import QuickActionsPanel from "../components/QuickAction";
import ScheduleCard from "../components/ScheduleCard";
import { getAvatarUrl } from "../../../utils/getAvatarUrl";
import iconMap from "../../../config/iconMap";
import { getNavLinksForRole } from "../../../config/navLinksConfig";
import styles from "./PratiquantDashboard.module.css";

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

const DURATION_LABELS = {
  "1_month": "1 mois",
  "3_months": "3 mois",
  "6_months": "6 mois",
  "1_year": "1 an",
};

function formatMemberSince(dateStr) {
  return new Date(dateStr).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function PratiquantDashboard() {
  const [profile, setProfile] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [favorites, setFavorites] = useState({ coaches: [], gyms: [] });
  const [gymSubscriptions, setGymSubscriptions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDashboard();
  }, []);

  async function fetchDashboard() {
    setError("");
    try {
      const [profileRes, bookingsRes, favoritesRes, gymSubsRes] = await Promise.all([
        fetch(`${API_URL}/user/profile`, { credentials: "include" }),
        fetch(`${API_URL}/pratiquant/bookings`, { credentials: "include" }),
        fetch(`${API_URL}/favorites/details`, { credentials: "include" }),
        fetch(`${API_URL}/pratiquant/gym-subscriptions`, { credentials: "include" }),
      ]);

      if (!profileRes.ok || !bookingsRes.ok || !favoritesRes.ok || !gymSubsRes.ok) {
        throw new Error("Impossible de charger votre tableau de bord");
      }

      setProfile(await profileRes.json());
      setBookings(await bookingsRes.json());
      setFavorites(await favoritesRes.json());
      setGymSubscriptions(await gymSubsRes.json());
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setIsLoading(false);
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

  const favoriteItems = [
    ...favorites.coaches.map((c) => ({ ...c, kind: "coach" })),
    ...favorites.gyms.map((g) => ({ ...g, kind: "gym" })),
  ].slice(0, 4);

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
          headerDetail="Prêt pour votre prochaine séance de haute intensité ?"
        />

        <ProfileCompletionBanner
          percentage={profile.completion_percentage}
          role={profile.role}
        />
        <Message type="error" text={error} />

        <div className={styles.statsGrid}>
          <StatsCard
            statsCardIcon={iconMap.valid}
            statsCardIndicator="À venir"
            statsCardTitle="Séances confirmées"
            statsCardData={upcomingConfirmed.length}
          />
          <StatsCard
            statsCardIcon={iconMap.hour}
            statsCardIndicator="En attente"
            statsCardTitle="Demandes envoyées"
            statsCardData={pendingBookings.length}
          />
          <StatsCard
            statsCardIcon={<Heart size={16} />}
            statsCardIndicator="Favoris"
            statsCardTitle="Coachs suivis"
            statsCardData={favorites.coaches.length}
          />
          <StatsCard
            statsCardIcon={iconMap.location}
            statsCardIndicator="Favoris"
            statsCardTitle="Salles suivies"
            statsCardData={favorites.gyms.length}
          />
          <StatsCard
            statsCardIcon={iconMap.dumbbell}
            statsCardIndicator="Actif"
            statsCardTitle="Salle(s) abonnée(s)"
            statsCardData={gymSubscriptions.length}
          />
        </div>

        <div className={styles.layoutGrid}>
          <div className={styles.mainColumn}>
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Mes prochaines séances</h2>
              {upcomingConfirmed.length === 0 ? (
                <p className={styles.emptyText}>
                  Aucune séance confirmée à venir.
                </p>
              ) : (
                <div className={styles.list}>
                  {upcomingConfirmed.map((booking) => (
                    <ScheduleCard
                      key={booking.id_booking}
                      userProfile={getAvatarUrl(booking.coach_avatar, "coach")}
                      username={booking.coach_name}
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
                    >
                      <Link to={`/coach/${booking.coach_id}`}>
                        <Button variant="outline" className={styles.customBtn}>
                          Voir profil
                        </Button>
                      </Link>
                    </ScheduleCard>
                  ))}
                </div>
              )}
            </section>

            <section className={styles.section}>
              <div className={styles.sectionHeaderRow}>
                <h2 className={styles.sectionTitle}>Demandes en attente</h2>
                <Link to="/my-reservations" className={styles.viewAllLink}>
                  Voir tout →
                </Link>
              </div>
              {pendingBookings.length === 0 ? (
                <p className={styles.emptyText}>Aucune demande en attente.</p>
              ) : (
                <div className={styles.list}>
                  {pendingBookings.slice(0, 2).map((booking) => (
                    <ScheduleCard
                      key={booking.id_booking}
                      userProfile={getAvatarUrl(booking.coach_avatar, "coach")}
                      username={booking.coach_name}
                      scheduleTime={formatSessionTime(booking)}
                      badge={
                        <StatusIndicator
                          color="blue"
                          className={styles.statusBadge}
                        >
                          <p>En attente</p>
                        </StatusIndicator>
                      }
                      description="Le coach doit confirmer ce créneau."
                    />
                  ))}
                </div>
              )}
            </section>
          </div>

          <div className={styles.sidebar}>
            <div className={styles.sidebarSection}>
              <div className={styles.sectionHeaderRow}>
                <h2 className={styles.sectionTitleSm}>Ma salle</h2>
              </div>
              {gymSubscriptions.length === 0 ? (
                <p className={styles.emptyText}>
                  Aucun abonnement à une salle pour le moment.
                </p>
              ) : (
                <div className={styles.list}>
                  {gymSubscriptions.map((sub) => (
                    <ScheduleCard
                      key={sub.id_subscription}
                      userProfile={sub.gym_image || getAvatarUrl(null, "salle")}
                      username={sub.gym_name}
                      scheduleTime={
                        DURATION_LABELS[sub.duration] || sub.duration
                      }
                      badge={
                        <StatusIndicator
                          color="cyan"
                          className={styles.statusBadge}
                        >
                          <p>Actif</p>
                        </StatusIndicator>
                      }
                      description={`Membre depuis le ${formatMemberSince(sub.created_at)}`}
                    >
                      <Link to={`/gym/${sub.id_gym}`}>
                        <Button variant="outline" className={styles.customBtn}>
                          Voir la salle
                        </Button>
                      </Link>
                    </ScheduleCard>
                  ))}
                </div>
              )}
            </div>

            <div className={styles.sidebarSection}>
              <div className={styles.sectionHeaderRow}>
                <h2 className={styles.sectionTitleSm}>Mes favoris</h2>
                <Link to="/favorites" className={styles.viewAllLink}>
                  Voir tout →
                </Link>
              </div>
              {favoriteItems.length === 0 ? (
                <p className={styles.emptyText}>
                  Aucun favori pour le moment.
                </p>
              ) : (
                <div className={styles.favoritesList}>
                  {favoriteItems.map((item) => (
                    <Link
                      key={`${item.kind}-${item.id}`}
                      to={item.kind === "coach" ? `/coach/${item.id}` : `/gym/${item.id}`}
                      className={styles.favoriteRow}
                    >
                      <img
                        src={
                          item.kind === "coach"
                            ? getAvatarUrl(item.avatar_url, "coach")
                            : item.image || getAvatarUrl(null, "salle")
                        }
                        alt={item.name}
                        className={styles.favoriteAvatar}
                      />
                      <span className={styles.favoriteName}>{item.name}</span>
                      <StatusIndicator
                        role={item.kind === "coach" ? "coach" : "salle"}
                        className={styles.favoriteBadge}
                      >
                        <p>{item.kind === "coach" ? "Coach" : "Salle"}</p>
                      </StatusIndicator>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <QuickActionsPanel
              actions={[
                {
                  id: "coaches",
                  label: "Rechercher un coach",
                  icon: iconMap.search,
                  href: "/coaches",
                },
                {
                  id: "gyms",
                  label: "Rechercher une salle",
                  icon: iconMap.search,
                  href: "/gyms",
                },
                {
                  id: "reservations",
                  label: "Mes réservations",
                  icon: iconMap.reservation,
                  href: "/my-reservations",
                },
                {
                  id: "favorites",
                  label: "Mes favoris",
                  icon: iconMap.emptyStar,
                  href: "/favorites",
                },
              ]}
            />
          </div>
        </div>
      </main>
    </>
  );
}

export default PratiquantDashboard;
