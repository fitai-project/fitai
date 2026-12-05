import Header from "../../../components/Header";
import Button from "../../../components/Button";
import styles from "./SelectSchedule.module.css";

const schedules = ["matin", "après-midi", "soir"];

function SelectSchedule({ label = "", value = [], onChange }) {
  function handleScheduleClick(schedule) {
    if (value.includes(schedule)) {
      onChange(value.filter((item) => item !== schedule));
    } else {
      onChange([...value, schedule]);
    }
  }
  return (
    <div className={styles.container}>
      <Header
        headerTitle={label}
        className={styles.customHeader}
        style={{ fontSize: "1.8rem" }}
      />

      <div className={styles.schedules}>
        {schedules.map((schedule) => (
          <Button
            key={schedule}
            type="button"
            variant={value.includes(schedule) ? "primary" : "outline"}
            className={styles.scheduleButton}
            onClick={() => handleScheduleClick(schedule)}
          >
            {schedule}
          </Button>
        ))}
      </div>
    </div>
  );
}

export default SelectSchedule;
