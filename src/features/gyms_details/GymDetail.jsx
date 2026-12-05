import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import PageHeader from "../../components/PageHeader";
import PhotoGallery from "./PhotoGallery";
import GymHeader from "./GymHeader";
import BookingSidebar from "./BookingSidebar";
import TabsNav from "./TabsNav";
import OverviewSection from "./OverviewSection";
import styles from "./GymDetail.module.css";

const GymDetail = () => {
  // Extrait l'id depuis l'URL
  const { id } = useParams();

  const [activeTab, setActiveTab] = useState("APERÇU");
  const [gym, setGym] = useState(null);

  // Récupère la salle correspondante depuis le backend
  useEffect(() => {
    if (!id) return;

    async function fetchGym() {
      try {
        const res = await fetch(`http://localhost:5001/api/gyms/${id}`, {
          credentials: "include",
        });
        if (!res.ok) {
          setGym(null);
          return;
        }
        const data = await res.json();

        // Le backend renvoie déjà location au bon format, pas besoin de le recalculer ici
        setGym(data);
      } catch (err) {
        console.error(err);
      }
    }

    fetchGym();
  }, [id]);

  // Écran de chargement si la salle n'est pas encore récupérée ou si l'ID est invalide
  if (!gym) {
    return (
      <div className={styles.pageWrapper}>
        <Navbar />
        <main
          className={styles.mainContent}
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            minHeight: "50vh",
          }}
        >
          <h2 style={{ color: "white", fontFamily: "var(--font-heading)" }}>
            CHARGEMENT...
          </h2>
        </main>
        <div className={styles.footerWrapper}>
          <Footer />
        </div>
      </div>
    );
  }

  const breadcrumbs = [
    { label: "Trouver votre salle", link: "/gyms" },
    { label: gym.name },
  ];

  // Affichage dynamique avec les données de la salle trouvée
  return (
    <div className={styles.pageWrapper}>
      <Navbar />

      <main className={styles.mainContent}>
        <PageHeader breadcrumbs={breadcrumbs} />

        <div className={styles.layoutGrid}>
          {/* Colonne de gauche */}
          <div className={styles.leftColumn}>
            <div className={styles.galleryWrapper}>
              <PhotoGallery photos={gym.photos} badge={gym.badge} />
            </div>

            <div className={styles.headerWrapper}>
              <GymHeader
                name={gym.name}
                rating={gym.rating}
                reviewCount={gym.reviewCount}
                city={gym.city}
                distanceKm={gym.distanceKm}
                fullAddress={gym.fullAddress}
                amenityTags={gym.amenityTags}
              />
            </div>

            <TabsNav activeTab={activeTab} onTabChange={setActiveTab} />

            <div className={styles.tabContent}>
              {activeTab === "APERÇU" && (
                <OverviewSection
                  description={gym.description}
                  videoUrl={gym.videoUrl}
                  facilities={gym.facilities}
                  location={gym.location}
                />
              )}
              {activeTab !== "APERÇU" && (
                <div className={styles.placeholder}>
                  <p>Contenu pour {activeTab} à venir.</p>
                </div>
              )}
            </div>
          </div>

          {/* Colonne de droite */}
          <div className={styles.rightColumn}>
            <BookingSidebar
              gymId={id}
              priceFrom={gym.priceFrom}
              currency={gym.currency}
              billingPeriod={gym.billingPeriod}
              openingHours={gym.openingHours}
            />
          </div>
        </div>
      </main>

      <div className={styles.footerWrapper}>
        <Footer />
      </div>
    </div>
  );
};

export default GymDetail;
