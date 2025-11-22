"use client";
import { useState, useEffect } from "react";

export default function useLocalStorage(key, initialValue) {
  const [stored, setStored] = useState(initialValue);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const item = localStorage.getItem(key);
      if (item) {
        setStored(JSON.parse(item));
      }
    } catch (err) {
      console.error("LocalStorage error:", err);
    }
    setHydrated(true);
  }, [key]);

  useEffect(() => {
    if (hydrated) {
      localStorage.setItem(key, JSON.stringify(stored));
    }
  }, [stored, hydrated, key]);

  return [stored, setStored, hydrated];
}
