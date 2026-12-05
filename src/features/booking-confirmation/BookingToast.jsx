import { useEffect } from "react";
import { CheckCircle2 } from "lucide-react";
import styles from "./BookingToast.module.css";

const BookingToast = ({ message, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  if (!message) return null;

  return (
    <div className={styles.toast}>
      <CheckCircle2 size={18} />
      <span>{message}</span>
    </div>
  );
};

export default BookingToast;