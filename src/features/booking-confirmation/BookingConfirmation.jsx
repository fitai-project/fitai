import { useState, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import GymSummaryHeader from "./GymSummaryHeader";
import DayFilterTabs from "./DayFilterTabs";
import ClassList from "./ClassList";
import BookingToast from "./BookingToast";
import styles from "./BookingConfirmation.module.css";

const BookingConfirmation = () => {
  const { id: gymId } = useParams();
  const [gym, setGym] = useState(null);
  const [classes, setClasses] = useState([]);
  const [activeDay, setActiveDay] = useState("today");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [toastMessage, setToastMessage] = useState("");

  const fetchClasses = useCallback(async () => {
    setIsLoading(true);
    setError("");

    try {
      const res = await fetch(
        `http://localhost:5001/api/gyms/${gymId}/classes?day=${activeDay}`,
        { credentials: "include" },
      );

      if (!res.ok) throw new Error("Erreur lors du chargement des séances");

      const data = await res.json();
      setGym(data.gym);
      setClasses(data.classes);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [gymId, activeDay]);

  useEffect(() => {
    fetchClasses();
  }, [fetchClasses]);

  const handleBook = async (classId) => {
    // Mise à jour optimiste : on n'attend pas de refaire un fetch complet,
    // on annule juste le changement local si le backend refuse
    const previousClasses = classes;
    setClasses((prev) =>
      prev.map((c) =>
        c.id === classId
          ? { ...c, capacityBooked: c.capacityBooked + 1, isBookedByCurrentUser: true }
          : c,
      ),
    );

    try {
      const res = await fetch(`http://localhost:5001/api/classes/${classId}/book`, {
        method: "POST",
        credentials: "include",
      });

      const data = await res.json();

      if (!res.ok) {
        setClasses(previousClasses);
        setToastMessage(data.message || "Impossible de réserver cette séance");
        return;
      }

      const bookedClass = classes.find((c) => c.id === classId);
      setToastMessage(`Place réservée — ${bookedClass.name}, Aujourd'hui ${bookedClass.startTime}`);
    } catch (err) {
      setClasses(previousClasses);
      setToastMessage("Une erreur est survenue, réessayez");
    }
  };

  return (
    <div className={styles.pageWrapper}>
      <Navbar links={[{ to: "/dashboard", label: "Dashboard" }, { to: "/gyms", label: "Salles" }]} />

      <BookingToast message={toastMessage} onClose={() => setToastMessage("")} />

      <main className={styles.mainContent}>
        {gym && (
          <GymSummaryHeader name={gym.name} address={gym.address} thumbnailUrl={gym.thumbnailUrl} />
        )}

        <h2 className={styles.sectionTitle}>TOUTES LES SÉANCES À VENIR</h2>
        <p className={styles.sectionSubtitle}>Réservez votre place — la capacité est limitée par séance</p>

        <DayFilterTabs activeDay={activeDay} onDayChange={setActiveDay} />

        <ClassList classes={classes} isLoading={isLoading} error={error} onBook={handleBook} />
      </main>

      <Footer />
    </div>
  );
};

export default BookingConfirmation;