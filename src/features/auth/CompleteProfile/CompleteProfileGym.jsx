import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./CompleteProfileGym.module.css";
import Navbar from "../Navbar";
import ProgressBar from "../../../components/ProgressBar";
import Header from "../../../components/Header";
import AddPictures from "../components/AddPictures";
import ImagePreview from "../components/ImagePreview";
import AddVideo from "../components/AddVideo";
import OpeningHours from "../../../components/OpeningHours";
import EquipmentGrid from "../../../components/EquipmentGrid";
import InputField from "../../../components/InputField";
import Message from "../../../components/Message";
import Button from "../../../components/Button";
import PageLoader from "../../../components/PageLoader";
import iconMap from "../../../config/iconMap";
import PricingSelector from "../components/PricingSelector";
import { useAuth } from "../../../context/AuthContext";

const EQUIPMENT_OPTIONS = [
  { value: "musculation", label: "MUSCULATION", icon: iconMap.dumbbell },
  { value: "cardio", label: "CARDIO", icon: iconMap.chart },
  { value: "piscine", label: "PISCINE", icon: iconMap.pool },
  { value: "sauna", label: "SAUNA", icon: iconMap.sauna },
  {
    value: "cours_collectifs",
    label: "COURS COLLECTIFS",
    icon: iconMap.members,
  },
  { value: "padel", label: "PADEL", icon: iconMap.padel },
  { value: "boxe", label: "BOXE", icon: iconMap.boxe },
  { value: "yoga", label: "YOGA", icon: iconMap.yoga },
];

function CompleteProfileGym() {
  const { refreshUser } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [photos, setPhotos] = useState([]);
  const [formData, setFormData] = useState({
    description: "",
    price_per_year: "",
    video_url: "",
  });
  const [openingHours, setOpeningHours] = useState({});
  const [equipment, setEquipment] = useState([]);
  const [pricing, setPricing] = useState({});

  // Price change handler
  async function handlePricingChange(newPricing) {
    setPricing(newPricing);

    try {
      const res = await fetch("http://localhost:5001/api/user/gym/pricing", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ pricing: newPricing }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setProfile((prev) => ({
        ...prev,
        completion_percentage: data.completion_percentage,
      }));
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  }

  useEffect(() => {
    async function fetchAll() {
      try {
        const [profileRes, photosRes] = await Promise.all([
          fetch("http://localhost:5001/api/user/profile", {
            credentials: "include",
          }),
          fetch("http://localhost:5001/api/user/gym/photos", {
            credentials: "include",
          }),
        ]);

        const profileData = await profileRes.json();
        const photosData = await photosRes.json();

        setProfile(profileData);
        setPhotos(photosData);
        setFormData({
          description: profileData.description || "",
          price_per_year: profileData.price_per_year || "",
          video_url: profileData.video_url || "",
        });
        setEquipment(profileData.equipment || []);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchAll();
  }, []);

  function handleChange(name, value) {
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  async function saveDetails(fieldName, value) {
    try {
      const res = await fetch("http://localhost:5001/api/user/gym/details", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ [fieldName]: value }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setProfile((prev) => ({
        ...prev,
        completion_percentage: data.completion_percentage,
      }));
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  }

  async function handlePhotoUpload(file) {
    const uploadFormData = new FormData();
    uploadFormData.append("photo", file);

    try {
      const res = await fetch("http://localhost:5001/api/user/gym/photos", {
        method: "POST",
        credentials: "include",
        body: uploadFormData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setPhotos((prev) => [...prev, data]);
      setProfile((prev) => ({
        ...prev,
        completion_percentage: data.completion_percentage,
      }));
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  }

  async function handlePhotoRemove(id_photo) {
    try {
      const res = await fetch(
        `http://localhost:5001/api/user/gym/photos/${id_photo}`,
        {
          method: "DELETE",
          credentials: "include",
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setPhotos((prev) => prev.filter((p) => p.id_photo !== id_photo));
      setProfile((prev) => ({
        ...prev,
        completion_percentage: data.completion_percentage,
      }));
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  }

  async function handleOpeningHoursChange(newHours) {
    setOpeningHours(newHours);

    const opening_hours = Object.entries(newHours).flatMap(([day, ranges]) =>
      ranges.map((r) => ({
        day_of_week: parseInt(day),
        start_time: r.start,
        end_time: r.end,
      })),
    );

    if (opening_hours.length === 0) return;

    try {
      const res = await fetch(
        "http://localhost:5001/api/user/gym/opening-hours",
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ opening_hours }),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setProfile((prev) => ({
        ...prev,
        completion_percentage: data.completion_percentage,
      }));
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  }

  async function handleEquipmentChange(newEquipment) {
    setEquipment(newEquipment);

    try {
      const res = await fetch("http://localhost:5001/api/user/gym/equipment", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ equipment: newEquipment }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setProfile((prev) => ({
        ...prev,
        completion_percentage: data.completion_percentage,
      }));
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  }

  function handleSubmit(e) {
    e.preventDefault();

    const errors = [];

    if (photos.length < 3) {
      errors.push("Minimum 3 photos requises");
    }
    if (!profile.adresse?.trim()) {
      errors.push("L'adresse est requise");
    }
    if (Object.keys(openingHours).length < 3) {
      errors.push("Au moins trois horaires d'ouverture est requis");
    }

    if (errors.length > 0) {
      setMessage({ type: "error", text: errors.join(" · ") });
      return;
    }

    refreshUser();
    navigate("/dashboard");
  }

  if (isLoading) return <PageLoader />;
  if (!profile) return <p>Erreur du chargement du profil</p>;

  return (
    <>
      <Navbar />

      <header className={`container ${styles.header}`}>
        <div className={styles.sectionBar}>
          <ProgressBar
            label="Compléter mon profil"
            percentage={profile.completion_percentage}
            message="Complétez votre profil pour apparaitre dans les recherches des pratiquants."
          />
        </div>
      </header>

      <main className={`container ${styles.main}`}>
        <section className={styles.messageIndicator}>
          <Message type={message.type} text={message.text} />
        </section>

        <section className={styles.gymImageSection}>
          <Header
            headerTitle="Photos de ma salle"
            className={styles.customHeader}
          />

          <div className={styles.imagesGridContainer}>
            <AddPictures addIcon={iconMap.add} onUpload={handlePhotoUpload} />
            {photos.map((photo) => (
              <ImagePreview
                key={photo.id_photo}
                imageSrc={`http://localhost:5001${photo.photo_url}`}
                onRemove={() => handlePhotoRemove(photo.id_photo)}
              />
            ))}
          </div>
          <p className={styles.info}>Minimum 3 photos requises</p>
        </section>

        <section className={styles.videoSection}>
          <Header
            headerTitle="Vidéo de présentation"
            className={styles.customHeader}
          />

          <AddVideo
            videoPreviewIcon={iconMap.video}
            videoUrl={formData.video_url}
          >
            <InputField
              label="Lien youtube"
              placeholder="https://youtube.com/watch?v=..."
              value={formData.video_url}
              onChange={(e) => handleChange("video_url", e.target.value)}
              onBlur={() => saveDetails("video_url", formData.video_url)}
            />
          </AddVideo>
        </section>

        <section className={styles.generalInformation}>
          <Header
            headerTitle="Informations Générales"
            className={styles.customHeader}
          />

          <InputField
            label="Description de la salle"
            placeholder="Présentez votre établissement, votre philosophie et vos points forts..."
            multiline
            value={formData.description}
            onChange={(e) => handleChange("description", e.target.value)}
            onBlur={() => saveDetails("description", formData.description)}
          />
        </section>

        <section className={styles.hoursSection}>
          <OpeningHours
            value={openingHours}
            onChange={handleOpeningHoursChange}
          />
        </section>

        <section className={styles.tarification}>
          <Header headerTitle="Tarification" className={styles.customHeader} />
          <PricingSelector value={pricing} onChange={handlePricingChange} />
        </section>

        <section className={styles.equipmentSection}>
          <Header headerTitle="Équipements" className={styles.customHeader} />
          <EquipmentGrid
            options={EQUIPMENT_OPTIONS}
            value={equipment}
            onChange={handleEquipmentChange}
          />
        </section>

        <div className={styles.btnContainer}>
          <Button
            className={styles.customSubmitBtn}
            variant="primary"
            shape="cut-corner"
            onClick={handleSubmit}
          >
            Enregistrer mon profil
          </Button>
        </div>
      </main>
    </>
  );
}

export default CompleteProfileGym;
