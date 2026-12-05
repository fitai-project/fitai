// src/components/home/SloganBanner.jsx
import React from "react";
import styles from "./SloganBanner.module.css";

const SloganBanner = () => {
  return (
    <section className={styles["slogan-banner"]}>
      <h2 className={styles["slogan-banner__text"]}>
        Dépassez vos <span>limite</span>
      </h2>
    </section>
  );
};

export default SloganBanner;
