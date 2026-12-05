import Button from "../../../components/Button";
import styles from "./DaySelectField.module.css";
import Header from "../../../components/Header";

function ActivityDays({ label = "", value = [], onChange }, className = "") {
  const days = [
    { value: "monday", label: "LUN" },
    { value: "tuesday", label: "MAR" },
    { value: "wednesday", label: "MER" },
    { value: "thursday", label: "JEU" },
    { value: "friday", label: "VEN" },
    { value: "saturday", label: "SAM" },
    { value: "sunday", label: "DIM" },
  ];

  function handleDayClick(day) {
    const newSelectedDays = value.includes(day)
      ? value.filter((item) => item !== day)
      : [...value, day];
    onChange(newSelectedDays);
  }

  return (
    <div className={`${styles.container} ${className}`}>
      <Header
        headerTitle={label}
        className={styles.customHeader}
        style={{ fontSize: "1.8rem" }}
      />

      <div className={styles.days}>
        {days.map((day) => (
          <Button
            key={day.value}
            type="button"
            variant={value.includes(day.value) ? "primary" : "outline"}
            shape="default"
            className={styles.dayButton}
            onClick={() => handleDayClick(day.value)}
          >
            {day.label}
          </Button>
        ))}
      </div>
    </div>
  );
}

export default ActivityDays;
