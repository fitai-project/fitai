// components/PricingSelector.jsx
import InputField from "../../../components/InputField";
import Button from "../../../components/Button";
import styles from "./PricingSelector.module.css";

const DURATIONS = [
  { value: "1_month", label: "1 MOIS" },
  { value: "3_months", label: "3 MOIS" },
  { value: "6_months", label: "6 MOIS" },
  { value: "1_year", label: "1 AN" },
];

function PricingSelector({ value = {}, onChange }) {
  function toggleDuration(duration) {
    const newValue = { ...value };
    if (newValue[duration] !== undefined) {
      delete newValue[duration];
    } else {
      newValue[duration] = "";
    }
    onChange(newValue);
  }

  function updatePrice(duration, price) {
    onChange({ ...value, [duration]: price });
  }

  return (
    <div className={styles.container}>
      <div className={styles.durationTabs}>
        {DURATIONS.map((d) => (
          <Button
            key={d.value}
            type="button"
            variant={value[d.value] !== undefined ? "primary" : "outline"}
            shape="cut-corner"
            className={styles.durationBtn}
            onClick={() => toggleDuration(d.value)}
          >
            {d.label}
          </Button>
        ))}
      </div>

      {Object.keys(value).length === 0 ? (
        <p className={styles.emptyState}>
          Sélectionnez au moins une durée d'abonnement.
        </p>
      ) : (
        Object.keys(value).map((duration) => {
          const durationLabel = DURATIONS.find(
            (d) => d.value === duration,
          )?.label;
          return (
            <div className={styles.tarifContainer}>
              <InputField
                key={duration}
                label={`Prix pour ${durationLabel}`}
                inputType="number"
                style={{ backgroundColor: `black` }}
                placeholder="Entrer le prix"
                value={value[duration]}
                onChange={(e) => updatePrice(duration, e.target.value)}
                suffix="MAD"
              />
            </div>
          );
        })
      )}
    </div>
  );
}

export default PricingSelector;
