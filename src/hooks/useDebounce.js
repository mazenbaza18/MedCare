import { useEffect, useState } from 'react';

/**
 * Delays updating a value until the user stops typing for `delay` ms.
 * Used for smooth debounced doctor search.
 */
export function useDebounce(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
