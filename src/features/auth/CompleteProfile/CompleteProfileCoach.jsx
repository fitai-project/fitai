import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../../components/Header";
import ProgressBar from "../../../components/ProgressBar";
import styles from "./CompleteProfileCoach.module.css";
import Navbar from "../Navbar";
import iconMap from "../../../config/iconMap";
import Message from "../../../components/Message";
import AvatarUpload from "../../../components/AvatarUpload";
import Button from "../../../components/Button";
import InputField from "../../../components/InputField";
import UploadFilesCard from "../components/UploadFilesCard";
import OpeningHours from "../../../components/OpeningHours";
import SpecialiteGrid from "../../../components/SpecialiteGrid";
import PageLoader from "../../../components/PageLoader";
import { useAuth } from "../../../context/AuthContext";
import DEFAULT_AVATAR_BY_ROLE from "../../../config/defaultAvatars";

const DAY_NUMBER_TO_NAME = {
  0: "sunday",
  1: "monday",
  2: "tuesday",
  3: "wednesday",
  4: "thursday",
  5: "friday",
  6: "saturday",
};
const DAY_NAME_TO_NUMBER = {
  sunday: 0,
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
};

function CompleteProfileCoach() {
  const { refreshUser } = useAuth();
  const fileInputRef = useRef(null);
  const navigate = useNavigate();
  const [message, setMessage] = useState({ type: "", text: "" });
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [openingHours, setOpeningHours] = useState({});
  const [formData, setFormData] = useState({ price_per_session: "" });
  const [certifications, setCertifications] = useState([]);
  const [specialites, setSpecialites] = useState([]);

  function handleChange(name, value) {
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  async function handleAvatarChange(e) {
    const file = e.target.files[0];
    if (!file) return;

    const uploadFormData = new FormData();
    uploadFormData.append("avatar", file);

    try {
      const res = await fetch("http://localhost:5001/api/user/avatar", {
        method: "POST",
        credentials: "include",
        body: uploadFormData,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Erreur lors de l'upload de la photo");
      }

      const data = await res.json();
      setProfile((prev) => ({
        ...prev,
        avatar_url: data.avatar_url,
        completion_percentage: data.completion_percentage,
      }));
      setMessage({ type: "success", text: "Photo de profil mise à jour" });
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  }

  useEffect(() => {
    async function fetchAll() {
      try {
        const [profileRes, availRes, certRes] = await Promise.all([
          fetch("http://localhost:5001/api/user/profile", {
            credentials: "include",
          }),
          fetch("http://localhost:5001/api/user/availabilities", {
            credentials: "include",
          }),
          fetch("http://localhost:5001/api/user/certifications", {
            credentials: "include",
          }),
        ]);

        const profileData = await profileRes.json();
        const availData = await availRes.json();
        const certData = await certRes.json();

        setProfile(profileData);
        setSpecialites(profileData.specialites || []);
        setCertifications(Array.isArray(certData) ? certData : []);

        const hours = {};
        availData.forEach((a) => {
          const dayNum = DAY_NAME_TO_NUMBER[a.day_of_week];
          if (!hours[dayNum]) hours[dayNum] = [];
          hours[dayNum].push({ start: a.start_time, end: a.end_time });
        });
        setOpeningHours(hours);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchAll();
  }, []);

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
      if (!res.ok)
        throw new Error(data.message || "Erreur lors de l'enregistrement");

      setProfile((prev) => ({
        ...prev,
        completion_percentage: data.completion_percentage,
      }));
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  }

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

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Erreur lors de l'upload du document");
      }

      const data = await res.json();
      setCertifications((prev) => [...prev, data]);
      setProfile((prev) => ({
        ...prev,
        completion_percentage: data.completion_percentage,
      }));
      setMessage({ type: "success", text: "Certification ajoutée" });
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
      if (!res.ok)
        throw new Error(data.message || "Erreur lors de la suppression");

      setCertifications((prev) =>
        prev.filter((cert) => cert.id_certification !== id),
      );
      setProfile((prev) => ({
        ...prev,
        completion_percentage: data.completion_percentage,
      }));
      setMessage({ type: "success", text: "Certification supprimée" });
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  }

  async function handleOpeningHoursChange(newHours) {
    setOpeningHours(newHours);

    const availabilities = Object.entries(newHours).flatMap(
      ([dayNum, ranges]) =>
        ranges.map((r) => ({
          day_of_week: DAY_NUMBER_TO_NAME[dayNum],
          start_time: r.start,
          end_time: r.end,
        })),
    );

    if (availabilities.length === 0) return;

    try {
      const res = await fetch("http://localhost:5001/api/user/availabilities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ availabilities }),
      });

      const data = await res.json();
      if (!res.ok)
        throw new Error(data.message || "Erreur lors de l'enregistrement");

      setProfile((prev) => ({
        ...prev,
        completion_percentage: data.completion_percentage,
      }));
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  }

  async function handlePriceBlur() {
    if (!formData.price_per_session) return;

    try {
      const res = await fetch("http://localhost:5001/api/user/price", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ price_per_session: formData.price_per_session }),
      });

      const data = await res.json();
      if (!res.ok)
        throw new Error(
          data.message || "Erreur lors de la mise à jour du prix",
        );

      setProfile((prev) => ({
        ...prev,
        completion_percentage: data.completion_percentage,
      }));
      setMessage({ type: "success", text: "Prix enregistré" });
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  }

  function handleSubmit(e) {
    e.preventDefault();

    const errors = [];

    if (Object.keys(openingHours).length === 0) {
      errors.push("Au moins un jour de disponibilité est requis");
    }
    if (!specialites.length) {
      errors.push("Au moins une spécialité est requise");
    }
    if (!formData.price_per_session) {
      errors.push("Le prix par séance est requis");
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
        <Header headerTitle="Photo de profil" className={styles.customHeader} />

        <form onSubmit={handleSubmit}>
          <Message type={message.type} text={message.text} />

          <div className={styles.profileContainer}>
            <AvatarUpload
              avatarUrl={
                profile.avatar_url
                  ? `http://localhost:5001${profile.avatar_url}`
                  : DEFAULT_AVATAR_BY_ROLE[profile.role]
              }
              onAvatarChange={handleAvatarChange}
              fileInputRef={fileInputRef}
              label=""
            />

            <div className={styles.aboutContainer}>
              <p className={styles.aboutProfile}>
                Une photo professionnelle inspire davantage confiance aux
                pratiquants.
              </p>
              <Button
                variant="outline"
                type="button"
                onClick={() => fileInputRef.current.click()}
              >
                Remplacer la photo
              </Button>
            </div>
          </div>

          <section className={styles.tarification}>
            <InputField
              label="Prix par séance"
              inputType="number"
              idInput="price_per_session"
              nameInput="price_per_session"
              placeholder="Entrer prix par séance"
              value={formData.price_per_session}
              onChange={(e) =>
                handleChange("price_per_session", e.target.value)
              }
              onBlur={handlePriceBlur}
              className={styles.customInputField}
              suffix="MAD/séance"
            />
          </section>

          <section className={styles.certifications}>
            <Header
              headerTitle="Certifications"
              className={styles.customHeader}
            />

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
                <p className="title">Déposer vos documents ici</p>
                <p className="detail">PDF ou Images (Max 5MB)</p>
              </label>
            </div>

            <div className={styles.uploadedFilesContainer}>
              {certifications.map((cert) => (
                <UploadFilesCard
                  key={cert.id_certification}
                  fileType="image"
                  fileName={cert.file_name}
                  onDelete={() =>
                    handleCertificationDelete(cert.id_certification)
                  }
                />
              ))}
            </div>
          </section>

          <section className={styles.specialites}>
            <Header headerTitle="Spécialités" className={styles.customHeader} />
            <SpecialiteGrid
              value={specialites}
              onChange={handleSpecialitesChange}
            />
          </section>

          <section className={styles.disponiblity}>
            <OpeningHours
              value={openingHours}
              onChange={handleOpeningHoursChange}
            />

            <div className={styles.btnContainer}>
              <Button
                className={styles.customSubmitBtn}
                type="submit"
                variant="primary"
                shape="cut-corner"
              >
                Enregistrer mon profil
              </Button>
            </div>
          </section>
        </form>
      </main>
    </>
  );
}

export default CompleteProfileCoach;
