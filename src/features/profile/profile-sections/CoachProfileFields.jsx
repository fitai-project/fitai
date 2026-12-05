// components/profile-sections/CoachProfileFields.jsx
import { useState } from "react";
import Header from "../../../components/Header";
import InputField from "../../../components/InputField";
import SpecialiteGrid from "../../../components/SpecialiteGrid";
import iconMap from "../../../config/iconMap";
import UploadFilesCard from "../../auth/components/UploadFilesCard";
import styles from "./CoachProfileFields.module.css";
import OpeningHours from "../../../components/OpeningHours";

const DAY_NUMBER_TO_NAME = {
  0: "sunday",
  1: "monday",
  2: "tuesday",
  3: "wednesday",
  4: "thursday",
  5: "friday",
  6: "saturday",
};

function CoachProfileFields({
  profile,
  certifications: initialCertifications,
  availabilities: initialAvailabilities,
  onUpdate,
  setMessage,
}) {
  const [specialites, setSpecialites] = useState(profile.specialite || []);
  const [dayHours, setDayHours] = useState(initialAvailabilities || {});
  const [priceValue, setPriceValue] = useState(profile.price_per_session || "");
  const [certifications, setCertifications] = useState(
    initialCertifications || [],
  );

  async function handleCertificationUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    const uploadFormData = new FormData();
    uploadFormData.append("certification", file);
    try {
      const res = await fetch("http://localhost:5001/api/user/certifications", {
        method: "POST",
        credentials: "include",
        body: uploadFormData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      onUpdate({
        completion_percentage: data.completion_percentage,
        certifications: [...certifications, data],
      });
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  }

  async function handleCertificationDelete(id) {
    try {
      const res = await fetch(
        `http://localhost:5001/api/user/certifications/${id}`,
        { method: "DELETE", credentials: "include" },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      onUpdate({
        completion_percentage: data.completion_percentage,
        certifications: certifications.filter((c) => c.id_certification !== id),
      });
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  }

  async function handleSpecialitesChange(newSpecialites) {
    setSpecialites(newSpecialites);
    try {
      const res = await fetch("http://localhost:5001/api/user/specialites", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ specialites: newSpecialites }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      onUpdate({ completion_percentage: data.completion_percentage });
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  }

  async function handlePriceBlur() {
    if (!priceValue) return;
    try {
      const res = await fetch("http://localhost:5001/api/user/price", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ price_per_session: priceValue }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      onUpdate({ completion_percentage: data.completion_percentage });
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  }

  async function saveAvailabilities(hours) {
    const dayKeys = Object.keys(hours);
    if (dayKeys.length === 0) return;

    try {
      const availabilities = dayKeys.flatMap((dayNum) =>
        hours[dayNum].map((range) => ({
          day_of_week: DAY_NUMBER_TO_NAME[dayNum],
          start_time: range.start,
          end_time: range.end,
        })),
      );

      const res = await fetch("http://localhost:5001/api/user/availabilities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ availabilities }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      onUpdate({ completion_percentage: data.completion_percentage });
      setMessage({ type: "success", text: "Disponibilités enregistrées" });
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  }

  function handleDayHoursChange(newHours) {
    setDayHours(newHours);
    saveAvailabilities(newHours);
  }

  return (
    <>
      <section className={styles.tarification}>
        <InputField
          label="Prix par séance"
          inputType="number"
          value={priceValue}
          onChange={(e) => setPriceValue(e.target.value)}
          onBlur={handlePriceBlur}
          suffix="MAD/séance"
        />
      </section>

      <section className={styles.specialites}>
        <Header headerTitle="Spécialités" className={styles.customHeader} />
        <SpecialiteGrid
          value={specialites}
          onChange={handleSpecialitesChange}
        />
      </section>

      <section className={styles.certifications}>
        <Header headerTitle="Certifications" className={styles.customHeader} />
        <div className="uploadCertificationContainer">
          <input
            id="certificate"
            type="file"
            accept=".pdf, .jpg, .jpeg, .png"
            className="fileInput"
            onChange={handleCertificationUpload}
          />
          <label htmlFor="certificate" className="uploadContent">
            <span className="icon">{iconMap.uploadFile}</span>
            <p className="detail">Déposer vos documents ici</p>
          </label>
        </div>
        <div className={styles.uploadedFilesContainer}>
          {certifications.map((cert) => (
            <UploadFilesCard
              key={cert.id_certification}
              fileType="image"
              fileName={cert.file_name}
              onDelete={() => handleCertificationDelete(cert.id_certification)}
              styles={styles}
            />
          ))}
        </div>
      </section>

      <section className={styles.disponiblity}>
        <Header headerTitle="Disponibilités" className={styles.customHeader} />
        <OpeningHours value={dayHours} onChange={handleDayHoursChange} />
      </section>
    </>
  );
}

export default CoachProfileFields;
