import { useState } from "react";
import styles from "../Signup.module.css";
import { useNavigate, useSearchParams } from "react-router-dom";

import Navbar from "../Navbar";
import Header from "../../../components/Header";
import InputField from "../../../components/InputField";
import Button from "../../../components/Button";
import Message from "../../../components/Message";
import {
  roleFieldsConfig,
  commonFields,
} from "../../../config/profileFieldsConfig";
import SelectField from "../../../components/SelectField";
import iconMap from "../../../config/iconMap";
import { useAuth } from "../../../context/AuthContext";

function CompleteProfile() {
  const { refreshUser } = useAuth();
  const [searchParams] = useSearchParams();
  const userRole = searchParams.get("role");
  const fullName = searchParams.get("full_name");
  const email = searchParams.get("email");

  const [errs, setErrs] = useState({});
  const [message, setMessage] = useState({
    type: "",
    text: "",
  });
  const navigate = useNavigate();

  const fields = [...commonFields, ...(roleFieldsConfig[userRole] || [])];

  const [formData, setFormData] = useState(
    Object.fromEntries(fields.map((f) => [f.name, ""])),
  );

  function handleChange(name, value) {
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const newErrs = {};
    fields.forEach((field) => {
      if (field.required && !formData[field.name]?.trim()) {
        newErrs[field.name] = `${field.label} est requis`;
      }
    });

    if (Object.keys(newErrs).length > 0) {
      setErrs(newErrs);
      setMessage({
        type: "error",
        text: "Veuillez remplir tous les champs requis.",
      });
      return;
    }

    setErrs({});
    setMessage({ type: "", text: "" });

    // coach_profiles.specialite is a text[] column — the select above only
    // collects one value, so wrap it before sending.
    const payload = { ...formData };
    if (payload.specialite) {
      payload.specialite = [payload.specialite];
    }

    try {
      const res = await fetch(
        "http://localhost:5001/api/user/complete-profile",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(payload),
        },
      );

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "une erreur est survenue");
      }

      refreshUser();
      navigate("/profile");
    } catch (err) {
      console.error(err);
      setMessage({ type: "error", text: err.message });
    }
  }

  return (
    <div className="pageWrapper">
      <Navbar />
      <div className="authScreen">
        <div className="authContainer container" style={{ maxWidth: "65em" }}>
          <Header
            headerTitle="Complétez votre profil"
            headerDetail="Terminez votre configuration pour accéder à votre tableau de bord"
          />

          <form className={styles.form} onSubmit={handleSubmit}>
            <Message type={message.type} text={message.text} />

            <div className="inputContainer">
              <InputField
                label="Nom complet"
                idInput="full_name"
                inputType="text"
                value={fullName || ""}
                icon={iconMap.user}
                readOnly
                disabled
              />

              <InputField
                label="E-mail"
                idInput="email"
                inputType="email"
                value={email || ""}
                icon={iconMap.email}
                readOnly
                disabled
              />
            </div>

            {fields.map((field) =>
              field.type === "select" ? (
                <SelectField
                  key={field.name}
                  idInput={field.name}
                  nameInput={field.name}
                  label={field.label}
                  options={field.options}
                  value={formData[field.name]}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                />
              ) : (
                <InputField
                  key={field.name}
                  idInput={field.name}
                  nameInput={field.name}
                  inputType={field.type}
                  label={field.label}
                  required={field.required}
                  multiline={field.multiline}
                  value={formData[field.name]}
                  placeholder={field.placeholder}
                  icon={iconMap[field.icon]}
                  error={errs[field.name]}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                />
              ),
            )}
            <Button variant="primary">Continuer &rarr;</Button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default CompleteProfile;
