import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/Navbar";
import PageHeader from "../../components/PageHeader";
import Button from "../../components/Button";
import Message from "../../components/Message";
import PageLoader from "../../components/PageLoader";
import GymGrid from "../gyms/GymGrid";
import CoachGrid from "../coaches/CoachGrid";
import styles from "./Favorites.module.css";
import { useAuth } from "../../context/AuthContext";
import { getNavLinksForRole } from "../../config/navLinksConfig";

const API_URL = "http://localhost:5001/api";

const TABS = [
  { key: "coaches", label: "Coaches" },
  { key: "gyms", label: "Salles" },
];

function Favorites() {
  const { user } = useAuth();
  const [coaches, setCoaches] = useState([]);
  const [gyms, setGyms] = useState([]);
  const [activeTab, setActiveTab] = useState("coaches");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchFavorites();
  }, []);

  async function fetchFavorites() {
    setError("");
    try {
      const res = await fetch(`${API_URL}/favorites/details`, {
        credentials: "include",
      });

      if (!res.ok) {
        throw new Error("Impossible de charger vos favoris");
      }

      const data = await res.json();
      setCoaches(data.coaches);
      setGyms(data.gyms);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleRemoveCoach(id_coach) {
    const previous = coaches;
    setCoaches((prev) => prev.filter((c) => c.id !== id_coach));

    try {
      const res = await fetch(`${API_URL}/favorites/coach/${id_coach}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Échec de la suppression du favori");
    } catch (err) {
      console.error(err);
      setCoaches(previous);
      setError(err.message);
    }
  }

  async function handleRemoveGym(id_gym) {
    const previous = gyms;
    setGyms((prev) => prev.filter((g) => g.id !== id_gym));

    try {
      const res = await fetch(`${API_URL}/favorites/${id_gym}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Échec de la suppression du favori");
    } catch (err) {
      console.error(err);
      setGyms(previous);
      setError(err.message);
    }
  }

  const breadcrumbs = [
    { label: "Dashboard", link: "/dashboard" },
    { label: "Mes favoris" },
  ];

  return (
    <div className={styles.page}>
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

      <main className={styles.main}>
        <PageHeader breadcrumbs={breadcrumbs} title="Mes favoris" />

        <Message type="error" text={error} />

        <div className={styles.tabs}>
          {TABS.map((tab) => (
            <button
              key={tab.key}
              className={`${styles.tab} ${activeTab === tab.key ? styles.tabActive : ""}`}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
              <span className={styles.tabBadge}>
                {tab.key === "coaches" ? coaches.length : gyms.length}
              </span>
            </button>
          ))}
        </div>

        {isLoading ? (
          <PageLoader fullScreen={false} />
        ) : activeTab === "coaches" ? (
          coaches.length === 0 ? (
            <div className={styles.empty}>
              <p>Vous n'avez pas encore de coach favori.</p>
              <Link to="/coaches">
                <Button variant="outline" shape="skewed" className={styles.emptyCta}>
                  Trouver un coach
                </Button>
              </Link>
            </div>
          ) : (
            <CoachGrid
              coaches={coaches}
              favoriteIds={new Set(coaches.map((c) => c.id))}
              onToggleFavorite={handleRemoveCoach}
            />
          )
        ) : gyms.length === 0 ? (
          <div className={styles.empty}>
            <p>Vous n'avez pas encore de salle favorite.</p>
            <Link to="/gyms">
              <Button variant="outline" shape="skewed" className={styles.emptyCta}>
                Trouver une salle
              </Button>
            </Link>
          </div>
        ) : (
          <GymGrid
            gyms={gyms}
            favoriteIds={new Set(gyms.map((g) => g.id))}
            onToggleFavorite={handleRemoveGym}
          />
        )}
      </main>
    </div>
  );
}

export default Favorites;