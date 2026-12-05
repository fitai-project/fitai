import { Link } from "react-router-dom";

import Navbar from "../../components/Navbar";
import Hero from "./Hero";
import Features from "../../components/Features";
import SloganBanner from "./SloganBanner";
import LocationsSection from "./LocationsSection";
import Footer from "../../components/Footer";
import styles from "./Home.module.css";
import Button from "../../components/Button";

const Home = () => {
  return (
    <div className={styles["home-page"]}>
      <Navbar
        actionButton={
          <Link to="/login">
            <Button
              variant="primary"
              shape="cut-corner"
              style={{ fontSize: "1.5rem" }}
            >
              SIGN IN
            </Button>
          </Link>
        }
      />

      <Hero />
      <main className="container">
        <Features />
        <SloganBanner />
        <LocationsSection />
        <Footer />
      </main>
    </div>
  );
};

export default Home;
