'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase/firebase';

const ColoursContext = createContext();

export function ColoursProvider({ children }) {
  const [colours, setColours] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const coloursCollection = collection(db, 'colours');

    const unsubscribe = onSnapshot(
      coloursCollection,
      (snapshot) => {
        const coloursData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setColours(coloursData);
        setLoading(false);
      },
      (error) => {
        console.error('Error loading colours collection:', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  return (
    <ColoursContext.Provider value={{ colours, loading }}>
      {children}
    </ColoursContext.Provider>
  );
}

export function useColours() {
  return useContext(ColoursContext);
}
