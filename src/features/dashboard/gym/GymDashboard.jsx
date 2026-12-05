import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import Navbar from "../../../components/Navbar";
import Button from "../../../components/Button";
import Header from "../../../components/Header";
import Message from "../../../components/Message";
import StatsCard from "../../../components/StatsCard";
import ReviewCard from "../../../components/ReviewCard";
import ProfileCompletionBanner from "../components/ProfileCompletionBanner";
import iconMap from "../../../config/iconMap";
import styles from "./GymDashboard.module.css";
import QuickActionsPanel from "../components/QuickAction";
import PageLoader from "../../../components/PageLoader";
import { getNavLinksForRole } from "../../../config/navLinksConfig";

const API_URL = "http://localhost:5001/api";

const DAY_NAMES = [
  "Dimanche",
  "Lundi",
  "Mardi",
  "Mercredi",
  "Jeudi",
  "Vendredi",
  "Samedi",
];

const PRICING_LABELS = {
  "1_day": "1 jour",
  "1_month": "1 mois",
  "3_months": "3 mois",
  "6_months": "6 mois",
  "1_year": "1 an",
};

function formatOpeningHours(rawOpeningHours) {
  let parsed = rawOpeningHours;
  if (typeof parsed === "string") {
    try {
      parsed = JSON.parse(parsed);
    } catch {
      parsed = [];
    }
  }
  if (!Array.isArray(parsed)) return [];

  const todayIndex = new Date().getDay();
  const byDay = new Map();
  parsed.forEach((slot) => {
    if (!byDay.has(slot.day_of_week)) byDay.set(slot.day_of_week, []);
    byDay.get(slot.day_of_week).push(slot);
  });

  return Array.from({ length: 7 }, (_, day) => ({
    day,
    label: DAY_NAMES[day],
    isToday: day === todayIndex,
    ranges: (byDay.get(day) || []).map(
      (s) => `${s.start_time.slice(0, 5)} - ${s.end_time.slice(0, 5)}`,
    ),
  }));
}

function GymDashboard() {
  const [profile, setProfile] = useState(null);
  const [reviewStats, setReviewStats] = useState({
    rating: 0,
    reviewCount: 0,
    reviews: [],
  });
  const [favoritesCount, setFavoritesCount] = useState(0);
  const [pricing, setPricing] = useState({});
  const [photos, setPhotos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDashboard();
  }, []);

  async function fetchDashboard() {
    setError("");
    try {
      const [profileRes, reviewsRes, favoritesRes, pricingRes, photosRes] =
        await Promise.all([
          fetch(`${API_URL}/user/profile`, { credentials: "include" }),
          fetch(`${API_URL}/user/gym/reviews`, { credentials: "include" }),
          fetch(`${API_URL}/user/gym/favorites-count`, {
            credentials: "include",
          }),
          fetch(`${API_URL}/user/gym/pricing`, { credentials: "include" }),
          fetch(`${API_URL}/user/gym/photos`, { credentials: "include" }),
        ]);

      if (
        !profileRes.ok ||
        !reviewsRes.ok ||
        !favoritesRes.ok ||
        !pricingRes.ok ||
        !photosRes.ok
      ) {
        throw new Error("Impossible de charger votre tableau de bord");
      }

      setProfile(await profileRes.json());
      setReviewStats(await reviewsRes.json());
      setFavoritesCount((await favoritesRes.json()).count);
      setPricing(await pricingRes.json());
      setPhotos(await photosRes.json());
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  if (isLoading) return <PageLoader />;
  if (!profile) return <p>Erreur de chargement</p>;

  const openingHours = formatOpeningHours(profile.opening_hours);
  const pricingEntries = Object.entries(pricing).filter(([, price]) => price);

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
            statsCardIcon={iconMap.fileImage}
            statsCardIndicator="Galerie"
            statsCardTitle="Photos (min. 3)"
            statsCardData={profile.photos_count}
          />
          <StatsCard
            statsCardIcon={iconMap.wallet}
            statsCardIndicator="Tarification"
            statsCardTitle="Formules configurées"
            statsCardData={pricingEntries.length}
          />
          <StatsCard
            statsCardIcon={iconMap.fillStar}
            statsCardIndicator="Note moyenne"
            statsCardTitle={`${reviewStats.reviewCount} avis`}
            statsCardData={reviewStats.reviewCount ? reviewStats.rating : "—"}
          />
          <StatsCard
            statsCardIcon={<Heart size={16} />}
            statsCardIndicator="Favoris"
            statsCardTitle="Pratiquants intéressés"
            statsCardData={favoritesCount}
          />
        </div>

        <div className={styles.layoutGrid}>
          <div className={styles.mainColumn}>
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Profil de la salle</h2>
              <div className={styles.profileCard}>
                {profile.adresse && (
                  <div className={styles.addressRow}>
                    <span className={styles.addressIcon}>
                      {iconMap.location}
                    </span>
                    <span>{profile.adresse}</span>
                  </div>
                )}

                {profile.description && (
                  <p className={styles.description}>{profile.description}</p>
                )}

                <div>
                  <p className={styles.subheading}>Horaires d'ouverture</p>
                  {profile.has_opening_hours ? (
                    <div className={styles.hoursList}>
                      {openingHours.map((day) => (
                        <div
                          key={day.day}
                          className={`${styles.hoursRow} ${day.isToday ? styles.hoursRowToday : ""}`}
                        >
                          <span>
                            {day.label}
                            {day.isToday && " (aujourd'hui)"}
                          </span>
                          <span>
                            {day.ranges.length > 0
                              ? day.ranges.join(", ")
                              : "Fermé"}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className={styles.emptyText}>
                      Horaires non configurés.
                    </p>
                  )}
                </div>

                {profile.equipment?.length > 0 && (
                  <div>
                    <p className={styles.subheading}>Équipements</p>
                    <div className={styles.chipRow}>
                      {profile.equipment.map((eq) => (
                        <span key={eq} className={styles.chip}>
                          {eq}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>

            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Avis récents</h2>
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
            </section>
          </div>

          <div className={styles.sidebar}>
            <div className={styles.sidebarSection}>
              <h2 className={styles.sectionTitleSm}>Tarification</h2>
              {pricingEntries.length === 0 ? (
                <p className={styles.emptyText}>Aucun tarif configuré.</p>
              ) : (
                <div className={styles.pricingCard}>
                  {pricingEntries.map(([duration, price]) => (
                    <div key={duration} className={styles.pricingRow}>
                      <span className={styles.pricingLabel}>
                        {PRICING_LABELS[duration] || duration}
                      </span>
                      <span className={styles.pricingValue}>{price} MAD</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className={styles.sidebarSection}>
              <h2 className={styles.sectionTitleSm}>Photos</h2>
              {photos.length === 0 ? (
                <p className={styles.emptyText}>Aucune photo ajoutée.</p>
              ) : (
                <div className={styles.photoGrid}>
                  {photos.slice(0, 4).map((photo) => (
                    <img
                      key={photo.id_photo}
                      src={`http://localhost:5001${photo.photo_url}`}
                      alt=""
                      className={styles.photoThumb}
                    />
                  ))}
                </div>
              )}
            </div>

            <QuickActionsPanel
              actions={[
                {
                  id: "reservations",
                  label: "Mes réservations",
                  icon: iconMap.reservation,
                  href: "/gym-reservations",
                },
                {
                  id: "photos",
                  label: "Gérer les photos",
                  icon: iconMap.fileImage,
                  href: "/profile",
                },
                {
                  id: "hours",
                  label: "Modifier les horaires",
                  icon: iconMap.hour,
                  href: "/profile",
                },
                {
                  id: "pricing",
                  label: "Modifier les tarifs",
                  icon: iconMap.wallet,
                  href: "/profile",
                },
                {
                  id: "profile",
                  label: "Modifier le profil",
                  icon: iconMap.settings,
                  href: "/profile",
                },
              ]}
            />
          </div>
        </div>
      </main>
    </>
  );
}

export default GymDashboard;
