import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyA10gk6hfTkvtayPwGX194r38IE3NgV_ME",
  authDomain: "smartspend-1ed79.firebaseapp.com",
  projectId: "smartspend-1ed79",
  storageBucket: "smartspend-1ed79.firebasestorage.app",
  messagingSenderId: "949542466082",
  appId: "1:949542466082:web:a1cbd1d8006920e260d07b",
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);

export default app;