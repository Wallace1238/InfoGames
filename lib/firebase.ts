// app/_lib/firebase.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApps, initializeApp } from 'firebase/app';
import { getReactNativePersistence, initializeAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyD0XqzNcWgfk8ELQygDb_TNwAY1YZcaOZw",
  authDomain: "infogames-1238.firebaseapp.com",
  projectId: "infogames-1238",
  storageBucket: "infogames-1238.firebasestorage.app",
  messagingSenderId: "657298376525",
  appId: "1:657298376525:web:a1000d284f96ca18cd1904",
  measurementId: "G-PD4G1Z9XGQ"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});
import { getFirestore } from 'firebase/firestore';

export const db = getFirestore(app);

export default app;
