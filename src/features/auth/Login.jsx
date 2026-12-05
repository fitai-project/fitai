import { useEffect, useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import styles from "./Login.module.css";

import Navbar from "./Navbar";
import Header from "../../components/Header";
import InputField from "../../components/InputField";
import Button from "../../components/Button";
import Message from "../../components/Message";
import { loginUser } from "../../../api/authApi";
import iconMap from "../../config/iconMap";
import { useAuth } from "../../context/AuthContext";

function Login() {
  const location = useLocation();
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [message, setMessage] = useState({
    type: location.state?.type || "",
    text: location.state?.message || "",
  });

  useEffect(() => {
    if (location.state?.message) {
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, []);

  async function handleFormSubmit(e) {
    e.preventDefault();
    const form = new FormData(e.target);
    const data = Object.fromEntries(form);

    try {
      await loginUser(data);

      // Fetch the fully-resolved profile (default avatar, completion %, role
      // fields) from /me instead of trusting the raw /login payload, so the
      // navbar and dashboard render the same data on first login as on reload.
      await refreshUser();
      navigate("/completeProfile");
    } catch (err) {
      console.error(err);
      setMessage({
        type: "error",
        text: err.message || "Email ou mot de passe incorrect",
      });
    }
  }

  return (
    <>
      <div className="pageWrapper">
        <div className={styles.background} />
        <Navbar />
        <div className="authScreen">
          <div className="formSide">
            <div className="container authContainer">
              <Header
                headerDetail="Enter vos identifants pour démarrer votre session."
                headerTitle="Portail d'accès"
              />
              <Message type={message.type} text={message.text} />
              <form className={styles.form} onSubmit={handleFormSubmit}>
                <InputField
                  label="Adresse e-mail"
                  idInput="email"
                  nameInput="email"
                  inputType="email"
                  placeholder="operateur@fitai.com"
                />
                <InputField
                  label="mot de passe"
                  idInput="password"
                  nameInput="password"
                  inputType="password"
                  placeholder="&bull; &bull; &bull; &bull; &bull; &bull; &bull; &bull; &bull;"
                ></InputField>
                <Button variant="primary">Connexion &rarr;</Button>
              </form>
              <div className={styles.divider}>
                <span className={styles.line} />
                <span className={styles.dividerText}>Ou continuer avec</span>
                <span className={styles.line} />
              </div>
              <a
                href="http://localhost:5001/api/auth/google"
                className={styles.googleLink}
              >
                <Button variant="outline" className={styles.fullWidthButton}>
                  {iconMap.google}
                  Se connecter avec google
                </Button>
              </a>

              <div className="additionalLinkContainer">
                <span className="additionalLinkMssg">Nouveau ici ?</span>
                <Link to="/signup" style={{ color: "white" }}>
                  <span className="additionalLink"> S'inscrire ici</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Login;
