import { useEffect, useState } from 'react';
import { useLocation } from "@remix-run/react";

export function useSessionStorage(key: string) {
  let location = useLocation();
  let [state, setLocalStorageState] = useState<Record<string, number>>(() => {
    if (typeof window === 'undefined') return 0;

    let positions = {};
    try {
      positions = JSON.parse(window.sessionStorage.getItem(key) ?? '{}');
    } catch (err) {}

    return positions;
  });

  function handleSetPosition(position: number) {
    setLocalStorageState({
      [location.key]: position,
      ...state,
    });
  }

  useEffect(() => {
    window.sessionStorage.setItem(key, JSON.stringify(state));
  }, [state]);

  return { position: state, setPosition: handleSetPosition };
}
