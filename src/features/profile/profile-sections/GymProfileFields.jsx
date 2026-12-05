// components/profile-sections/GymProfileFields.jsx
import { useState } from "react";
import Header from "../../../components/Header";
import InputField from "../../../components/InputField";
import AddPictures from "../../auth/components/AddPictures";
import ImagePreview from "../../auth/components/ImagePreview";
import AddVideo from "../../auth/components/AddVideo";
import OpeningHours from "../../../components/OpeningHours";
import EquipmentGrid from "../../../components/EquipmentGrid";
import PricingSelector from "../../auth/components/PricingSelector";
import iconMap from "../../../config/iconMap";
import styles from "./GymProfileFields.module.css";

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

function convertToGroupedFormat(flatHours) {
  let parsed = flatHours;

  if (typeof flatHours === "string") {
    try {
      parsed = JSON.parse(flatHours);
    } catch {
      return {};
    }
  }

  if (!Array.isArray(parsed)) return parsed || {};

  const grouped = {};
  parsed.forEach(({ day_of_week, start_time, end_time }) => {
    if (!grouped[day_of_week]) grouped[day_of_week] = [];
    grouped[day_of_week].push({ start: start_time, end: end_time });
  });
  return grouped;
}

function GymProfileFields({
  profile,
  photos,
  pricing: initialPricing,
  onUpdate,
  setMessage,
}) {
  const [formData, setFormData] = useState({
    adresse: profile.adresse || "",
    description: profile.description || "",
    video_url: profile.video_url || "",
  });
  const [openingHours, setOpeningHours] = useState(
    convertToGroupedFormat(profile.opening_hours),
  );
  const [equipment, setEquipment] = useState(profile.equipment || []);
  const [pricing, setPricing] = useState(initialPricing || {});

  function handleChange(name, value) {
    setFormData((prev) => ({ ...prev, [name]: value }));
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

      onUpdate({
        completion_percentage: data.completion_percentage,
        photos: [...photos, data],
      });
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  }

  async function handlePhotoRemove(id_photo) {
    try {
      const res = await fetch(
        `http://localhost:5001/api/user/gym/photos/${id_photo}`,
        { method: "DELETE", credentials: "include" },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      onUpdate({
        completion_percentage: data.completion_percentage,
        photos: photos.filter((p) => p.id_photo !== id_photo),
      });
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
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
      onUpdate({ completion_percentage: data.completion_percentage });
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
      onUpdate({ completion_percentage: data.completion_percentage });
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
      onUpdate({ completion_percentage: data.completion_percentage });
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  }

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
      onUpdate({ completion_percentage: data.completion_percentage });
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  }

  return (
    <>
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
          label="Adresse"
          placeholder="Ex: 12 Rue Ain Diab, Casablanca"
          icon={iconMap.location}
          required
          value={formData.adresse}
          onChange={(e) => handleChange("adresse", e.target.value)}
          onBlur={() => saveDetails("adresse", formData.adresse)}
        />
        <InputField
          label="Description de la salle"
          placeholder="Présentez votre établissement..."
          multiline
          value={formData.description}
          onChange={(e) => handleChange("description", e.target.value)}
          onBlur={() => saveDetails("description", formData.description)}
        />
      </section>

      <section className={styles.hoursSection}>
        <Header
          headerTitle="Horaires d'ouverture"
          className={styles.customHeader}
        />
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
    </>
  );
}

export default GymProfileFields;
