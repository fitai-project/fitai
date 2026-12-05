import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../../components/Navbar";
import Header from "../../../components/Header";
import Button from "../../../components/Button";
import Message from "../../../components/Message";
import PageLoader from "../../../components/PageLoader";
import Spinner from "../../../components/Spinner";
import StatsCard from "../../../components/StatsCard";
import ScheduleCard from "../../dashboard/components/ScheduleCard";
import StatusIndicator from "../../../components/StatusIndicator";
import iconMap from "../../../config/iconMap";
import { getAvatarUrl } from "../../../utils/getAvatarUrl";
import styles from "./GymSubscribers.module.css";
import { useAuth } from "../../../context/AuthContext";
import { getNavLinksForRole } from "../../../config/navLinksConfig";

const API_URL = "http://localhost:5001/api";

const TABS = [
  { key: "active", label: "Actifs" },
  { key: "cancelled", label: "Résiliés" },
];

const DURATION_LABELS = {
  "1_month": "1 mois",
  "3_months": "3 mois",
  "6_months": "6 mois",
  "1_year": "1 an",
};

// Durée approximative en mois, pour estimer une date d'expiration à
// l'affichage — gym_subscriptions n'a pas de colonne de fin de période,
// donc ceci est indicatif uniquement, pas une valeur qui gate quoi que ce soit.
const DURATION_MONTHS = { "1_month": 1, "3_months": 3, "6_months": 6, "1_year": 12 };

function formatDate(dateValue) {
  return new Date(dateValue).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function estimateExpiry(createdAt, duration) {
  const months = DURATION_MONTHS[duration];
  if (!months) return null;
  const expiry = new Date(createdAt);
  expiry.setMonth(expiry.getMonth() + months);
  return expiry;
}

function GymSubscribers() {
  const { user } = useAuth();
  const [subscribers, setSubscribers] = useState([]);
  const [activeTab, setActiveTab] = useState("active");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmingId, setConfirmingId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    fetchSubscribers();
  }, []);

  async function fetchSubscribers() {
    setError("");
    try {
      const res = await fetch(`${API_URL}/gym/subscribers`, {
        credentials: "include",
      });

      if (!res.ok) {
        throw new Error("Impossible de charger vos membres");
      }

      setSubscribers(await res.json());
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleCancel(id_subscription) {
    setCancellingId(id_subscription);
    setError("");
    try {
      const res = await fetch(
        `${API_URL}/gym-subscriptions/${id_subscription}/cancel`,
        { method: "PUT", credentials: "include" },
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Erreur lors de la résiliation");
      }

      setSubscribers((prev) =>
        prev.map((s) =>
          s.id_subscription === id_subscription
            ? { ...s, status: "cancelled" }
            : s,
        ),
      );
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setCancellingId(null);
      setConfirmingId(null);
    }
  }

  const activeSubscribers = subscribers.filter((s) => s.status === "active");
  const cancelledSubscribers = subscribers.filter(
    (s) => s.status === "cancelled",
  );
  const filteredSubscribers =
    activeTab === "active" ? activeSubscribers : cancelledSubscribers;

  const monthlyRevenue = activeSubscribers.reduce(
    (sum, s) => sum + (Number(s.price) || 0),
    0,
  );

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
          headerDetail="Consultez et gérez les abonnements de votre salle."
        />

        <Message type="error" text={error} />

        <div className={styles.statsRow}>
          <StatsCard
            statsCardIcon={iconMap.members}
            statsCardIndicator="Actifs"
            statsCardTitle="Membres abonnés"
            statsCardData={activeSubscribers.length}
          />
          <StatsCard
            statsCardIcon={iconMap.wallet}
            statsCardIndicator="Cumul"
            statsCardTitle="Revenu des abonnements actifs"
            statsCardData={`${monthlyRevenue} MAD`}
          />
          <StatsCard
            statsCardIcon={iconMap.close}
            statsCardIndicator="Résiliés"
            statsCardTitle="Abonnements annulés"
            statsCardData={cancelledSubscribers.length}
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
              <span className={styles.tabBadge}>
                {tab.key === "active"
                  ? activeSubscribers.length
                  : cancelledSubscribers.length}
              </span>
            </button>
          ))}
        </div>

        <div className={styles.list}>
          {filteredSubscribers.length === 0 ? (
            <div className={styles.empty}>
              <span className={styles.emptyIcon}>{iconMap.members}</span>
              <p>
                {activeTab === "active"
                  ? "Aucun membre abonné pour le moment."
                  : "Aucun abonnement résilié."}
              </p>
            </div>
          ) : (
            filteredSubscribers.map((sub) => {
              const isConfirming = confirmingId === sub.id_subscription;
              const isCancelling = cancellingId === sub.id_subscription;
              const expiry = estimateExpiry(sub.created_at, sub.duration);

              return (
                <ScheduleCard
                  key={sub.id_subscription}
                  userProfile={
                    sub.member_avatar || getAvatarUrl(null, "pratiquant")
                  }
                  username={sub.member_name}
                  scheduleTime={`${DURATION_LABELS[sub.duration] || sub.duration}${
                    sub.price ? ` · ${sub.price} MAD` : ""
                  }`}
                  isActive={sub.status === "active"}
                  badge={
                    <StatusIndicator
                      color={sub.status === "active" ? "cyan" : "primary-color"}
                      className={styles.statusBadge}
                    >
                      <p>{sub.status === "active" ? "Actif" : "Résilié"}</p>
                    </StatusIndicator>
                  }
                  description={
                    `Membre depuis le ${formatDate(sub.created_at)}` +
                    (sub.status === "active" && expiry
                      ? ` · Expire le ${formatDate(expiry)}`
                      : "")
                  }
                >
                  {sub.status === "active" &&
                    (isConfirming ? (
                      <>
                        <span className={styles.confirmText}>Résilier ?</span>
                        <Button
                          variant="primary"
                          shape="skewed-right"
                          className={styles.customBtn}
                          disabled={isCancelling}
                          onClick={() => handleCancel(sub.id_subscription)}
                        >
                          {isCancelling ? (
                            <Spinner size="sm" color="var(--secondary-color)" />
                          ) : (
                            "Oui, résilier"
                          )}
                        </Button>
                        <Button
                          variant="outline"
                          className={styles.customBtn}
                          disabled={isCancelling}
                          onClick={() => setConfirmingId(null)}
                        >
                          Non
                        </Button>
                      </>
                    ) : (
                      <Button
                        variant="outline"
                        shape="skewed-left"
                        className={styles.customBtn}
                        onClick={() => setConfirmingId(sub.id_subscription)}
                      >
                        {iconMap.close} Résilier
                      </Button>
                    ))}
                </ScheduleCard>
              );
            })
          )}
        </div>
      </main>
    </>
  );
}

export default GymSubscribers;
