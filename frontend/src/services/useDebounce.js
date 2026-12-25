import { useEffect, useState } from "react";

// Waits until the user stops typing before returning the new value.
// Used so search does not call the API on every key press.
export default function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
