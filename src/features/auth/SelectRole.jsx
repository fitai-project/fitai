import { useState } from "react";
import { useNavigate } from "react-router-dom";

import Navbar from "./Navbar";
import styles from "./SelectRole.module.css";
import RoleCard from "../../components/RoleCard";
import Button from "../../components/Button";
import Message from "../../components/Message";

import AthleteIcon from "../../assets/athlete.png";
import CoachBackground from "../../assets/CoachBackground.png";
import GymBackground from "../../assets/GymBackground.png";

const roles = [
  {
    name: "pratiquant",
    title: "athlète",
    description:
      "Trouver des établissements d'élite, réservez des séances spécialisées et suivez vos performances.",
    backgroundImage: AthleteIcon,
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="23"
        height="23"
        fill="currentColor"
        className="bi bi-person-walking"
        viewBox="0 0 16 16"
      >
        <path d="M9.5 1.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0M6.44 3.752A.75.75 0 0 1 7 3.5h1.445c.742 0 1.32.643 1.243 1.38l-.43 4.083a1.8 1.8 0 0 1-.088.395l-.318.906.213.242a.8.8 0 0 1 .114.175l2 4.25a.75.75 0 1 1-1.357.638l-1.956-4.154-1.68-1.921A.75.75 0 0 1 6 8.96l.138-2.613-.435.489-.464 2.786a.75.75 0 1 1-1.48-.246l.5-3a.75.75 0 0 1 .18-.375l2-2.25Z" />
        <path d="M6.25 11.745v-1.418l1.204 1.375.261.524a.8.8 0 0 1-.12.231l-2.5 3.25a.75.75 0 1 1-1.19-.914zm4.22-4.215-.494-.494.205-1.843.006-.067 1.124 1.124h1.44a.75.75 0 0 1 0 1.5H11a.75.75 0 0 1-.531-.22Z" />
      </svg>
    ),
  },
  {
    name: "salle",
    title: "salle",
    description:
      "Gérer votre espace, automatisez les réservations et controlez les protocoles d'accès.",
    backgroundImage: CoachBackground,
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="23"
        height="23"
        fill="currentColor"
        className="bi bi-shop-window"
        viewBox="0 0 16 16"
      >
        <path d="M2.97 1.35A1 1 0 0 1 3.73 1h8.54a1 1 0 0 1 .76.35l2.609 3.044A1.5 1.5 0 0 1 16 5.37v.255a2.375 2.375 0 0 1-4.25 1.458A2.37 2.37 0 0 1 9.875 8 2.37 2.37 0 0 1 8 7.083 2.37 2.37 0 0 1 6.125 8a2.37 2.37 0 0 1-1.875-.917A2.375 2.375 0 0 1 0 5.625V5.37a1.5 1.5 0 0 1 .361-.976zm1.78 4.275a1.375 1.375 0 0 0 2.75 0 .5.5 0 0 1 1 0 1.375 1.375 0 0 0 2.75 0 .5.5 0 0 1 1 0 1.375 1.375 0 1 0 2.75 0V5.37a.5.5 0 0 0-.12-.325L12.27 2H3.73L1.12 5.045A.5.5 0 0 0 1 5.37v.255a1.375 1.375 0 0 0 2.75 0 .5.5 0 0 1 1 0M1.5 8.5A.5.5 0 0 1 2 9v6h12V9a.5.5 0 0 1 1 0v6h.5a.5.5 0 0 1 0 1H.5a.5.5 0 0 1 0-1H1V9a.5.5 0 0 1 .5-.5m2 .5a.5.5 0 0 1 .5.5V13h8V9.5a.5.5 0 0 1 1 0V13a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5a.5.5 0 0 1 .5-.5" />
      </svg>
    ),
  },
  {
    name: "coach",
    title: "coach",
    description:
      "Organizez vos effectifs, planifiez vos séances et diffusez vos disponibilités.",
    backgroundImage: GymBackground,
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="23"
        height="23"
        fill="currentColor"
        className="bi bi-whistle"
        viewBox="0 0 16 16"
      >
        <path d="M1 5.5a2.5 2.5 0 0 1 2.5-2.5h4.586a2 2 0 0 1 1.414.586l.914.914H14.5A1.5 1.5 0 0 1 16 6v1a1.5 1.5 0 0 1-1.5 1.5h-1.6a3.502 3.502 0 0 1-6.9-.5H3.5A2.5 2.5 0 0 1 1 5.5m2.5-1.5a1.5 1.5 0 1 0 0 3h1.55a1 1 0 0 0 .577-.183 2.5 2.5 0 0 1 1.746-.317H8.5v-.293l-1.207-1.207A1 1 0 0 0 6.586 5H3.5a1.5 1.5 0 0 1-1.5-1.5zm5.5 3a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5" />
      </svg>
    ),
  },
];

function SelectRole() {
  const [roleSelected, setRoleSelected] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  async function handleFormSubmit(e) {
    e.preventDefault();

    if (!roleSelected) {
      setError("Please select a role first.");
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      const res = await fetch("http://localhost:5001/api/user/role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ role: roleSelected }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Échec de l'enregistrement du rôle.");
      }

      const updatedUser = await res.json();

      const params = new URLSearchParams({
        role: updatedUser.role,
        full_name: updatedUser.full_name,
        email: updatedUser.email,
      });

      navigate(`/complete-profile?${params}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <Navbar />
      <header className={`container ${styles.header}`}>
        <h2 className={styles.headerTitle}>Choisissez votre voie</h2>
        <p className={styles.headerDetail}>
          Sélectionnez votre role principale pour configurer votre interface.
          Votre séction détermine les outils et les analyses disponibles.
        </p>
      </header>
      <form
        className={`container ${styles.formContainer}`}
        onSubmit={handleFormSubmit}
      >
        <Message type="error" text={error} />
        <div className={styles.roleContainer}>
          {roles.map((role) => (
            <RoleCard
              key={role.name}
              role={role}
              checked={roleSelected === role.name}
              name="role"
              onSelect={() => setRoleSelected(role.name)}
            >
              <h3 className={styles.roleTitle}>{role.name}</h3>
              <p className={styles.roleDescription}>{role.description}</p>
            </RoleCard>
          ))}
        </div>

        <Button variant="primary" shape="cut-corner" className={styles.button}>
          <span className={!roleSelected && styles.buttonOverlay} />
          Continuer &rarr;
        </Button>
      </form>
    </>
  );
}

export default SelectRole;
