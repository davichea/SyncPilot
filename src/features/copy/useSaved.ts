// A value that is remembered after the app closes.
import { useState } from 'react';

export function useSaved(key: string) {
  const [value, setValue] = useState(() => localStorage.getItem(key) ?? '');
  const save = (next: string) => {
    localStorage.setItem(key, next);
    setValue(next);
  };
  return [value, save] as const;
}
