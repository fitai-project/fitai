import Navbar from "../../components/Navbar";
import { Link, useNavigate } from "react-router-dom";
import Button from "../../components/Button";
import Header from "../../components/Header";
import iconMap from "../../config/iconMap";
import InputField from "../../components/InputField";
import {
  roleFieldsConfig,
  commonFields,
} from "../../config/profileFieldsConfig";
import { getNavLinksForRole } from "../../config/navLinksConfig";
import AvatarUpload from "../../components/AvatarUpload";

import CoachProfileFields from "./profile-sections/CoachProfileFields";
import GymProfileFields from "./profile-sections/GymProfileFields";

import styles from "./Profile.module.css";
import { useEffect, useState } from "react";
import Message from "../../components/Message";
import { useAuth } from "../../context/AuthContext";

const DAY_NAME_TO_NUMBER = {
  sunday: 0,
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
};

// dans fetchProfile, remplace la reconstruction par :

function Profile() {
  const { refreshUser } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [errs, setErrs] = useState({});
  const [message, setMessage] = useState({ type: "", text: "" });
  const [isOverlayActive, setIsOverlayActive] = useState(false);
  const [formData, setFormData] = useState(null);
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  });
  const [passwordMessage, setPasswordMessage] = useState({
    type: "",
    text: "",
  });
  const [gymPhotos, setGymPhotos] = useState([]);
  const [gymPricing, setGymPricing] = useState({});

  // Verify if there's any changes on the form
  const hasChanges = JSON.stringify(formData) !== JSON.stringify(profile);

  const [coachCertifications, setCoachCertifications] = useState([]);
  const [coachAvailabilities, setCoachAvailabilities] = useState({});

  useEffect(() => {
    async function fetchProfile() {
      try {
        const res = await fetch("http://localhost:5001/api/user/profile", {
          credentials: "include",
        });
        const data = await res.json();
        setProfile(data);
        setFormData(data);

        if (data.role === "salle") {
          const photosRes = await fetch(
            "http://localhost:5001/api/user/gym/photos",
            {
              credentials: "include",
            },
          );
          setGymPhotos(await photosRes.json());

          const pricingRes = await fetch(
            "http://localhost:5001/api/user/gym/pricing",
            {
              credentials: "include",
            },
          );
          setGymPricing(await pricingRes.json());
        }

        if (data.role === "coach") {
          const certRes = await fetch(
            "http://localhost:5001/api/user/certifications",
            { credentials: "include" },
          );
          setCoachCertifications(await certRes.json());

          const availRes = await fetch(
            "http://localhost:5001/api/user/availabilities",
            { credentials: "include" },
          );
          const availData = await availRes.json();

          const dayHours = {};
          availData.forEach((a) => {
            const dayNum = DAY_NAME_TO_NUMBER[a.day_of_week];
            if (!dayHours[dayNum]) dayHours[dayNum] = [];
            dayHours[dayNum].push({ start: a.start_time, end: a.end_time });
          });
          setCoachAvailabilities(dayHours);
        }
      } catch (err) {
        setMessage({ type: "error", text: err.message });
      } finally {
        setIsLoading(false);
      }
    }
    fetchProfile();
  }, []);

  // Early return so if the profile doesn't exists or the loading state early exists so the app don't crash
  if (isLoading) return;
  if (!profile) return;

  const fields = [...commonFields, ...(roleFieldsConfig[profile.role] || [])];

  // handle changes on profile form
  function handleChange(name, value) {
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  // Handle password change
  function handlePasswordChange(name, value) {
    setPasswordData((prev) => ({ ...prev, [name]: value }));
  }

  // Upload image profile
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
      setProfile((prev) => ({ ...prev, avatar_url: data.avatar_url }));
      setMessage({ type: "success", text: "Photo de profil mise à jour" });
      refreshUser();
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  }

  async function handleLogout() {
    try {
      await fetch("http://localhost:5001/api/logout", {
        method: "POST",
        credentials: "include",
      });
      navigate("/login");
    } catch (err) {
      console.error(err);
    }
  }

  // Handle profile form submit
  async function handleFormSubmit(e) {
    e.preventDefault();

    const newErrs = {};
    fields.forEach((field) => {
      const value = formData[field.name];
      const isEmpty = Array.isArray(value)
        ? value.length === 0
        : !value?.toString().trim();

      if (field.required && isEmpty) {
        newErrs[field.name] = `${field.label} est requis`;
      }
    });

    setErrs({});
    setMessage({ type: "", text: "" });

    try {
      const res = await fetch("http://localhost:5001/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Erreur lors de la mise a jour");
      }

      const updateProfile = await res.json();
      setProfile(updateProfile);
      setFormData(updateProfile);
      setMessage({ type: "success", text: "Profil mis à jour avec succés" });
    } catch (err) {
      setMessage({ type: "error", message: err.message });
    }
  }

  // Handle password form submit
  async function handlePasswordSubmit(e) {
    e.preventDefault();

    if (passwordData.newPassword !== passwordData.confirmNewPassword) {
      setPasswordMessage({
        type: "error",
        text: "Les mots de passe ne correspondent pas ",
      });
      return;
    }

    setPasswordMessage({ type: "", text: "" });

    try {
      const res = await fetch("http://localhost:5001/api/user/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(passwordData),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(
          data.message || "Erreur lors du changement de mot de passe",
        );
      }

      setPasswordMessage({ type: "success", text: data.message });
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmNewPassword: "",
      });

      setTimeout(() => {
        setIsOverlayActive(false);
        setPasswordMessage({ type: "", text: "" });
      }, 1500);
    } catch (err) {
      setPasswordMessage({ type: "error", text: err.message });
    }
  }
  {
    console.log(
      "URL construite:",
      `http://localhost:5001${profile.avatar_url}`,
    );
  }

  console.log(profile);

  return (
    <div className={styles.profilePage}>
      <Navbar
        links={getNavLinksForRole(profile.role)}
        actionButton={
          <Link to="/login">
            <Button variant="primary" shape="cut-corner">
              SIGN IN
            </Button>
          </Link>
        }
      />

      <div className={`container ${styles.main}`}>
        <Header
          headerTitle={`Paramètres du profil - `}
          headerUsername={profile.role}
          headerDetail="Gérez vos information personnelles et sécurizez vos données d'entrainement"
        />

        <div className={styles.userInfoContainer}>
          <div className={styles.sectionTitleContainer}>
            <span className={styles.sectionIcon}>{iconMap.user}</span>
            <h2 className={styles.sectionTitle}>Profil</h2>
          </div>
          <form
            className={styles.form}
            onSubmit={handleFormSubmit}
            id="profileForm"
          >
            <AvatarUpload
              avatarUrl={`http://localhost:5001${profile.avatar_url}`}
              onAvatarChange={handleAvatarChange}
            />
            <div className={styles.inputContainer}>
              <Message type={message.type} text={message.text} />
              <div className={styles.inputFieldContainer}>
                <InputField
                  label="Nom Complet"
                  idInput="full_name"
                  inputType="text"
                  nameInput="full_name"
                  placeholder="Mohammed Alaoui"
                  icon={iconMap.user}
                  value={formData["full_name"]}
                  onChange={(e) => handleChange("full_name", e.target.value)}
                />

                <InputField
                  label="Email"
                  idInput="email"
                  nameInput="email"
                  inputType="email"
                  placeholder="example@example.com"
                  icon={iconMap.email}
                  value={formData["email"]}
                  onChange={(e) => handleChange("email", e.target.value)}
                />

                {/* Champs communs : téléphone, ville */}
                {commonFields.map((field) => (
                  <InputField
                    key={field.name}
                    label={field.label}
                    idInput={field.name}
                    nameInput={field.name}
                    inputType={field.type}
                    placeholder={field.placeholder}
                    icon={iconMap[field.icon]}
                    required={field.required}
                    value={formData[field.name] || ""}
                    onChange={(e) => handleChange(field.name, e.target.value)}
                    error={errs[field.name]}
                  />
                ))}
              </div>

              {profile.role === "coach" && (
                <>
                  {roleFieldsConfig.coach
                    .filter((field) => field.type === "text" && field.multiline)
                    .map((field) => (
                      <InputField
                        key={field.name}
                        label={field.label}
                        idInput={field.name}
                        nameInput={field.name}
                        inputType="text"
                        multiline
                        placeholder={field.placeholder}
                        required={field.required}
                        value={formData[field.name] || ""}
                        onChange={(e) =>
                          handleChange(field.name, e.target.value)
                        }
                      />
                    ))}

                  <CoachProfileFields
                    profile={profile}
                    certifications={coachCertifications}
                    availabilities={coachAvailabilities}
                    onUpdate={(updates) => {
                      if (updates.certifications !== undefined) {
                        setCoachCertifications(updates.certifications);
                        delete updates.certifications;
                      }
                      setProfile((prev) => ({ ...prev, ...updates }));
                    }}
                    setMessage={setMessage}
                  />
                </>
              )}

              {profile.role === "salle" && (
                <GymProfileFields
                  profile={profile}
                  photos={gymPhotos}
                  pricing={gymPricing}
                  onUpdate={(updates) => {
                    if (updates.photos !== undefined) {
                      setGymPhotos(updates.photos);
                      delete updates.photos;
                    }
                    setProfile((prev) => ({ ...prev, ...updates }));
                  }}
                  setMessage={setMessage}
                />
              )}
            </div>
          </form>
        </div>

        {/* Security and the submit button */}
        <div className={styles.userInfoContainer}>
          <div className={styles.sectionTitleContainer}>
            <span className={styles.sectionIcon}>{iconMap.security}</span>
            <h2 className={styles.sectionTitle}>Sécurité</h2>
          </div>
          <div className={`margin-top--sm ${styles.inputContainer}`}>
            <InputField
              label="Mot de passe"
              idInput="password"
              nameInput="password"
              inputType="password"
              placeholder="&bull; &bull; &bull; &bull; &bull; &bull; &bull; &bull; &bull; &bull;"
              disabled
              readOnly
            />
            <span
              onClick={() => setIsOverlayActive(true)}
              className={styles.changePassword}
            >
              Changer le mot de passe
            </span>
          </div>
        </div>
        <div className={`${isOverlayActive ? styles.overlay : "hide"}`}>
          <div className={styles.resetPasswordContainer}>
            <div className="autScreen">
              <div
                className={`authContainer container ${styles["authContainer--custom"]}`}
              >
                <Header headerTitle="Changer le mot de passe" />

                <Message
                  type={passwordMessage.type}
                  text={passwordMessage.text}
                />
                <form
                  className={styles.formOverlay}
                  onSubmit={handlePasswordSubmit}
                >
                  <InputField
                    label="mot de passe actuel"
                    idInput="currentPassword"
                    nameInput="currentPassword"
                    inputType="password"
                    placeholder="&bull; &bull; &bull; &bull; &bull; &bull; &bull; &bull; &bull; &bull;"
                    value={passwordData.currentPassword}
                    showToggle={true}
                    onChange={(e) =>
                      handlePasswordChange("currentPassword", e.target.value)
                    }
                  />
                  <InputField
                    label="Nouveau mot de passe"
                    idInput="newPassword"
                    nameInput="newPassword"
                    inputType="password"
                    placeholder="&bull; &bull; &bull; &bull; &bull; &bull; &bull; &bull; &bull; &bull;"
                    icon={iconMap.lock}
                    value={passwordData.newPassword}
                    showToggle={true}
                    onChange={(e) =>
                      handlePasswordChange("newPassword", e.target.value)
                    }
                  />
                  <InputField
                    label="Confirmer le nouveau mot de passe"
                    idInput="confirmPassword"
                    nameInput="confirmPassword"
                    inputType="password"
                    placeholder="&bull; &bull; &bull; &bull; &bull; &bull; &bull; &bull; &bull; &bull;"
                    icon={iconMap.valid}
                    value={passwordData.confirmNewPassword}
                    showToggle={true}
                    onChange={(e) =>
                      handlePasswordChange("confirmNewPassword", e.target.value)
                    }
                  />
                  <div className={styles.btnContainer}>
                    <Button
                      variant="primary"
                      shape="default"
                      className={styles.button}
                    >
                      Confirmer &rarr;
                    </Button>
                    <Button
                      variant="outline"
                      shape="default"
                      onClick={() => setIsOverlayActive(false)}
                    >
                      Annuler
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
        <div
          className={`${!hasChanges ? styles.buttonCenter : ""} ${styles.btnContainer}`}
        >
          {hasChanges && (
            <Button
              variant="primary"
              shape="skewed-right"
              type="submit"
              form="profileForm"
            >
              Enregister les modification
            </Button>
          )}
          <Button
            variant="outline"
            shape="skewed-left"
            className={styles.customButton}
            onClick={handleLogout}
          >
            Se déconnecter
          </Button>
        </div>
      </div>
    </div>
  );
}

export default Profile;
