import { useState } from "react";
import { Link } from "react-router-dom";
import styles from "./Signup.module.css";
import { useNavigate } from "react-router-dom";

import Navbar from "./Navbar";
import Header from "../../components/Header";
import InputField from "../../components/InputField";
import Button from "../../components/Button";
import SelectBtn from "../../components/SelectBtn";
import SelectField from "../../components/SelectField";
import { signupUser } from "../../../api/authApi";
import Message from "../../components/Message";
import iconMap from "../../config/iconMap";

const roleFieldsConfig = {
  pratiquant: [],
  salle: [
    {
      idInput: "adresse",
      nameInput: "adresse",
      label: "Adresse",
      inputType: "text",
      placeholder: "Ex: 12 Rue Ain Diab",
    },
  ],
  coach: [
    {
      idInput: "bio",
      nameInput: "bio",
      label: "Bio (optionnel)",
      inputType: "text",
      required: false,
      multiline: "true",
    },
  ],
};

function Signup() {
  const navigate = useNavigate();
  const [selectedValue, setSelected] = useState("pratiquant");
  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  async function handleFormSubmit(e) {
    e.preventDefault();
    const form = new FormData(e.target);
    const data = Object.fromEntries(form);
    data.role = selectedValue;

    if (data.password !== data.confirmPassword) {
      setMessage({
        type: "error",
        text: "Les mots de passe ne correspondent pas. Veuillez réssayer.",
      });
      return;
    }

    setMessage({ type: "", text: "" });

    try {
      const result = await signupUser(data);
      console.log("Succes:", result);

      const successMessage = "Votre compte a été créé avec succès !";

      navigate("/login", {
        state: { message: successMessage, type: "success" },
      });
    } catch (err) {
      console.error(err);
      setMessage({
        type: "error",
        text: err.message || "Une erreur est survenue lors de l'inscription",
      });
    }
  }

  function handleRoleChange(newRole) {
    setSelected(newRole);
    setMessage({ type: "", text: "" });
  }

  return (
    <div className="pageWrapper">
      <Navbar />
      <div className="authScreen">
        <div className="authContainer container">
          <Header
            headerTitle="Rejoindre l'élite"
            headerDetail="Créer votre compte pour accéder au réseau FitAI"
          />

          <form
            className={styles.form}
            key={selectedValue}
            onSubmit={handleFormSubmit}
          >
            <SelectBtn
              name="users"
              options={[
                { value: "pratiquant", label: "PRATIQUANT" },
                { value: "salle", label: "SALLE" },
                { value: "coach", label: "COACH" },
              ]}
              selectedValue={selectedValue}
              onChange={handleRoleChange}
            />
            <Message type={message.type} text={message.text} />
            <InputField
              label={
                selectedValue === "salle" ? "Nome de la salle" : "Nom complet"
              }
              idInput="nom"
              nameInput="nom"
              inputType="text"
              placeholder="Ex: Jean Dupont"
              icon={iconMap.user}
            />
            <InputField
              label="E-mail"
              idInput="email"
              nameInput="email"
              inputType="email"
              placeholder="contact@exemple.com"
              icon={iconMap.email}
            />

            <div className="inputContainer">
              <InputField
                label="Téléphone"
                idInput="telephone"
                nameInput="telephone"
                inputType="tel"
                placeholder="06 00 00 00 00"
                pattern="0[67][0-9]{8}"
                title="Numéro de téléphone marocain invalid (ex: 0612121212)"
                icon={iconMap.phone}
              />

              <InputField
                label="Ville"
                idInput="ville"
                nameInput="ville"
                inputType="text"
                placeholder="Casablanca"
                icon={iconMap.location}
              />
            </div>
            {roleFieldsConfig[selectedValue].map((champ) =>
              champ.inputType === "select" ? (
                <SelectField key={champ.idInput} {...champ} />
              ) : (
                <InputField key={champ.idInput} {...champ} />
              ),
            )}

            <div className="inputContainer">
              <InputField
                label="Mot de passe"
                idInput="password"
                nameInput="password"
                inputType="password"
                placeholder="&bull; &bull; &bull; &bull; &bull; &bull; &bull; &bull;"
              />
              <InputField
                label="Confirmation"
                idInput="confirmPassword"
                nameInput="confirmPassword"
                inputType="password"
                placeholder="&bull; &bull; &bull; &bull; &bull; &bull; &bull; &bull;"
              />
            </div>
            <Button variant="primary">Créer mon compte</Button>
          </form>
          <div className="additionalLinkContainer">
            <span className="additionalLinkMssg">Déja un compte ?</span>
            <Link to="/login" style={{ color: "white" }}>
              <span className="additionalLink">Se connecter</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Signup;
