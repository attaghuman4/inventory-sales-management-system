import { useEffect } from "react";

// Shows a green (success) or red (error) message.
// message = { type: "success" | "error", text: "..." }  or  null
export default function AlertMessage({ message, onClose }) {
  // Success messages disappear by themselves after a few seconds
  useEffect(() => {
    if (message && message.type === "success") {
      const timer = setTimeout(onClose, 4000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  if (!message) return null;

  const isSuccess = message.type === "success";

  return (
    <div
      className={`alert ${isSuccess ? "alert-success" : "alert-danger"} d-flex align-items-start gap-2 no-print`}
      role="alert"
    >
      <i
        className={`bi ${isSuccess ? "bi-check-circle-fill" : "bi-exclamation-triangle-fill"} mt-1`}
      ></i>
      <div className="flex-grow-1">{message.text}</div>
      <button type="button" className="btn-close" onClick={onClose} aria-label="Close"></button>
    </div>
  );
}
