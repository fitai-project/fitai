import { CreditCard, Map, Dumbbell } from "lucide-react";
import styles from "./Features.module.css";

const defaultFeatures = [
  {
    icon: CreditCard,
    title: "UNE SEULE PLATEFORME",
    description:
      "Fini les multiples abonnements. Trouvez, comparez et réservez auprès de tous nos partenaires depuis un seul endroit.",
  },
  {
    icon: Map,
    title: "PARTOUT AU MAROC",
    description:
      "De Casablanca à Marrakech, vos séances s'adaptent à votre vie, où que vous soyez.",
    tags: ["CASABLANCA", "RABAT", "MARRAKECH"],
  },
  {
    icon: Dumbbell,
    title: "COACHS D'EXPERTS",
    description:
      "Des coachs certifiés et des séances spécialisées pour vous pousser au-delà de vos limites.",
  },
];

import { isValidElement } from "react";

export function FeatureCard({ icon, title, description, tags }) {
  const iconElement = isValidElement(icon)
    ? icon
    : (() => {
        const Icon = icon;
        return <Icon size={32} strokeWidth={1.5} />;
      })();

  return (
    <div className={styles["feature-card"]}>
      <span className={styles["feature-card__icon"]}>{iconElement}</span>
      <h3 className={styles["feature-card__title"]}>{title}</h3>
      <p className={styles["feature-card__desc"]}>{description}</p>

      {tags && tags.length > 0 && (
        <div className={styles["feature-card__tags"]}>
          {tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
      )}
    </div>
  );
}

const Features = ({ features = defaultFeatures }) => {
  return (
    <section className={styles.features}>
      <div className={styles["features__container"]}>
        {features.map((feature) => (
          <FeatureCard key={feature.title} {...feature} />
        ))}
      </div>
    </section>
  );
};

export default Features;
