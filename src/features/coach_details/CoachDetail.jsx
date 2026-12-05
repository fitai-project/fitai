import { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import Navbar from "../../components/Navbar";
import StarRating from "../../components/StarRating";
import ReviewCard from "../../components/ReviewCard";
import CertificationBadge from "../../components/CertificationBadge";
import Message from "../../components/Message";
import iconMap from "../../config/iconMap";
import BookingWidget from "./components/BookingWidget";
import styles from "./CoachDetail.module.css";
import Button from "../../components/Button";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import PageHeader from "../../components/PageHeader";
import PageLoader from "../../components/PageLoader";

function CoachDetail() {
  const { id } = useParams();
  const [coach, setCoach] = useState(null);
  const [availabilities, setAvailabilities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState({ type: "", text: "" });
  const bookingWidgetRef = useRef(null);

  const breadcrumbs = [
    { label: "Trouver votre coach", link: "/coaches" },
    { label: "à propos du coach", link: "/coach/:id" },
  ];

  useEffect(() => {
    async function fetchAll() {
      try {
        const [coachRes, availRes] = await Promise.all([
          fetch(`http://localhost:5001/api/coaches/${id}`, {
            credentials: "include",
          }),
          fetch(`http://localhost:5001/api/coaches/${id}/availabilities`, {
            credentials: "include",
          }),
        ]);

        if (coachRes.ok) setCoach(await coachRes.json());
        if (availRes.ok) setAvailabilities(await availRes.json());
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchAll();
  }, [id]);

  if (isLoading) return <PageLoader />;
  if (!coach) return <p>Coach introuvable</p>;

  function scrollToBooking() {
    bookingWidgetRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  return (
    <div className={styles.pageWrapper}>
      <Navbar />
      <main className={`container ${styles.main} ${styles.mainContent}`}>
        <PageHeader breadcrumbs={breadcrumbs} />
        <Message type={message.type} text={message.text} />

        <div className={styles.layoutGrid}>
          <div className={styles.leftColumn}>
            <img
              src={`http://localhost:5001${coach.avatar_url}`}
              alt={coach.full_name}
              className={styles.coverImage}
            />
          </div>

          <div className={`${styles.headerRow} ${styles.rightColumn}`}>
            <div>
              <h1 className={styles.name}>{coach.full_name}</h1>
              {coach.city && (
                <p className={styles.location}>
                  {iconMap.location} {coach.city}
                </p>
              )}
              <StarRating
                rating={coach.rating}
                reviewCount={coach.reviewCount}
              />
            </div>

            <div className={styles.priceBar}>
              <div className={styles.priceBarContent}>
                <p className={styles.priceLabel}>Tarif</p>
                <p className={styles.price}>
                  {coach.price_per_session} MAD
                  <span className={styles.session}>/séance</span>
                </p>
              </div>

              <Button
                variant="primary"
                shape="skewed"
                className={styles.customBtn}
                onClick={scrollToBooking}
              >
                Réserver
              </Button>
            </div>
          </div>
        </div>

        <div className={styles.contentGrid}>
          <div className={styles.leftColumn}>
            <section className={styles.section}>
              <Header headerTitle="À propos" className={styles.customHeader} />
              <p className={styles.bio}>{coach.bio}</p>
            </section>

            {coach.certifications?.length > 0 && (
              <section className={styles.section}>
                <Header
                  headerTitle="Certifications"
                  className={styles.customHeader}
                />

                <div
                  className={styles.certGrid}
                  data-multi={coach.certifications.length > 2}
                >
                  {coach.certifications.map((cert) => (
                    <CertificationBadge
                      key={cert.id_certification}
                      label={cert.file_name}
                      downloadUrl={`http://localhost:5001/api/certifications/${cert.id_certification}/download`}
                    />
                  ))}
                </div>
              </section>
            )}

            {coach.reviews?.length > 0 && (
              <section className={styles.section}>
                <h2 className={styles.sectionTitle}>
                  <span className={styles.bar} />
                  Avis des pratiquants
                </h2>
                <div className={styles.reviewsGrid}>
                  {coach.reviews.map((review, i) => (
                    <ReviewCard
                      key={i}
                      reviewerName={review.reviewer_name}
                      rating={review.rating}
                      comment={review.comment}
                      date={review.created_at}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className={styles.rightColumn} ref={bookingWidgetRef}>
            <BookingWidget
              providerId={coach.id_user}
              coachName={coach.full_name}
              pricePerSession={coach.price_per_session}
              availabilities={availabilities}
              setMessage={setMessage}
            />
          </aside>
        </div>
      </main>
      <footer>
        <Footer />
      </footer>
    </div>
  );
}

export default CoachDetail;
