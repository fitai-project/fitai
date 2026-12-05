import Button from "../../../components/Button";
import ProgressBar from "../../../components/ProgressBar";
import styles from "./ProfileCompletionBanner.module.css";
import { Link } from "react-router-dom";

function ProfileCompletionBanner({ percentage, isSearchable, role }) {
  if (percentage >= 100) return null;

  // A pratiquant is never listed/searchable, so "boost your visibility to
  // clients" makes no sense for them — they complete their profile for
  // their own booking experience, not to be found by anyone.
  let message =
    "Complétez votre profil pour booster votre visibilité auprès des nouveaux clients.";
  if (role === "pratiquant") {
    message =
      "Complétez votre profil pour profiter d'une expérience de réservation plus fluide.";
  } else if (isSearchable === false) {
    message =
      "Complétez les champs requis (tarif, disponibilités, adresse, horaires...) pour apparaître dans les résultats de recherche des pratiquants.";
  } else if (isSearchable === true) {
    message =
      "Vous êtes visible dans les résultats de recherche ! Complétez votre profil à 100% pour le maximiser.";
  }

  return (
    <div className={styles.profileCompletionBanner}>
      <div className={styles.profileCompletionContent}>
        <ProgressBar percentage={percentage} />
        <p className={styles.message}>{message}</p>
      </div>
      <div className={styles.profileCompletionLink}>
        <Link to="/profile">
          <Button variant="primary" shape="skewed" className={styles.customBtn}>
            Compléter votre profil &rarr;
          </Button>
        </Link>
      </div>
    </div>
  );
}

export default ProfileCompletionBanner;
