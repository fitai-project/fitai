import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import Button from "../../components/Button";
import styles from "./BookingSidebar.module.css";

const BookingSidebar = ({
  gymId,
  currency,
  openingHours,
}) => {
  const navigate = useNavigate();
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingStatus, setIsCheckingStatus] = useState(true);
  const [error, setError] = useState("");
  const [pricingOptions, setPricingOptions] = useState([]);
  const [selectedDuration, setSelectedDuration] = useState(null);

  // On vérifie le statut au chargement pour ne pas faire recliquer
  // "S'abonner" à quelqu'un qui l'est déjà
  useEffect(() => {
    async function checkStatus() {
      try {
        const res = await fetch(
          `http://localhost:5001/api/gyms/${gymId}/subscription-status`,
          { credentials: "include" },
        );

        if (res.status === 401) {
          setIsCheckingStatus(false);
          return;
        }

        const data = await res.json();
        setIsSubscribed(data.isSubscribed);
      } catch (err) {
        // Silencieux : si la vérification échoue, on laisse juste le
        // bouton "S'abonner" par défaut, pas bloquant pour la page
      } finally {
        setIsCheckingStatus(false);
      }
    }

    checkStatus();
  }, [gymId]);

  // Récupère les formules de prix par durée, sélectionne la première par défaut
  useEffect(() => {
    async function fetchPricing() {
      try {
        const res = await fetch(
          `http://localhost:5001/api/gyms/${gymId}/pricing`,
          { credentials: "include" },
        );

        const data = await res.json();
        setPricingOptions(data.pricing || []);

        if (data.pricing?.length > 0) {
          setSelectedDuration(data.pricing[0].duration);
        }
      } catch (err) {
        // Pas de blocage si le chargement des prix échoue : le bouton
        // d'abonnement reste juste désactivé faute de durée sélectionnable
      }
    }

    fetchPricing();
  }, [gymId]);

  const handleSubscribe = async () => {
    if (!selectedDuration) return;

    setIsLoading(true);
    setError("");

    try {
      const res = await fetch(`http://localhost:5001/api/gyms/${gymId}/subscribe`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ duration: selectedDuration }),
      });

      if (res.status === 401) {
        navigate("/login");
        return;
      }

      const data = await res.json();

      if (!data.success) {
        setError("Une erreur est survenue, réessayez");
        return;
      }

      setIsSubscribed(true);
    } catch (err) {
      setError("Une erreur est survenue, réessayez");
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewGymInfo = () => {
    navigate(`/gym/${gymId}/classes`);
  };

  const currentPrice = pricingOptions.find(
    (p) => p.duration === selectedDuration,
  )?.price;

  return (
    <aside className={styles.sidebar}>
      <div className={styles.priceSection}>
        {/* Sélecteur de durée : en face du prix, permet de faire varier le montant affiché */}
        {!isSubscribed && pricingOptions.length > 0 && (
          <div className={styles.durationSelector}>
            {pricingOptions.map((option) => (
              <button
                key={option.duration}
                type="button"
                className={`${styles.durationOption} ${
                  selectedDuration === option.duration ? styles.durationOptionActive : ""
                }`}
                onClick={() => setSelectedDuration(option.duration)}
              >
                {option.duration}
              </button>
            ))}
          </div>
        )}

        {/* Pricing Labels */}
        <div className={styles.priceLabels}>
          <span className={styles.labelDesktop}>à partir de</span>
          <span className={styles.labelMobile}>MEMBERSHIP</span>

          <div className={styles.priceDisplay}>
            <span className={styles.priceMobilePrefix}>À partir de </span>
            <span className={styles.priceAmount}>{currentPrice ?? "..."}</span>
            <span className={styles.currency}> {currency} </span>
            <span className={styles.period}>/{selectedDuration || ""}</span>
          </div>
        </div>

        {/* Boutons d'action */}
        <div className={styles.actionButtons}>
          {isSubscribed ? (
            <>
              <div className={styles.subscribedBadge}>
                <CheckCircle2 size={18} /> ABONNÉ
              </div>
              <Button
                variant="outline"
                shape="default"
                className={styles.viewGymBtn}
                onClick={handleViewGymInfo}
              >
                VOIR INFOS GYM
              </Button>
            </>
          ) : (
            <Button
              variant="primary"
              shape="cut-corner"
              className={styles.bookBtn}
              onClick={handleSubscribe}
              disabled={isLoading || isCheckingStatus || !selectedDuration}
            >
              <span className={styles.btnTextDesktop}>
                {isLoading ? "..." : "s'abonner"}
              </span>
              <span className={styles.btnTextMobile}>
                {isLoading ? "..." : "s'abonner"}
              </span>
            </Button>
          )}
        </div>

        {error && <p className={styles.errorText}>{error}</p>}
      </div>

      {/* Tableau des horaires : entièrement masqué sur mobile */}
      <div className={styles.scheduleSection}>
        <hr className={styles.separator} />
        <ul className={styles.scheduleList}>
          {openingHours.map((slot, index) => (
            <li
              key={index}
              className={`${styles.scheduleItem} ${slot.isToday ? styles.today : ""}`}
            >
              <span className={styles.days}>
                {slot.days} {slot.isToday && "(Aujourd'hui)"}
              </span>
              <span className={styles.hours}>{slot.hours}</span>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
};

export default BookingSidebar;
