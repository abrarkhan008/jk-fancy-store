import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// TODO: Replace with your Firebase config
// Get this from Firebase Console > Project Settings > Your apps
const firebaseConfig = {
  apiKey: "AIzaSyAOaWs7g0zA6CTe4w-QQW8Yg2wVq6boIEQ",
  authDomain: "jk-fancy-store.firebaseapp.com",
  projectId: "jk-fancy-store",
  storageBucket: "jk-fancy-store.firebasestorage.app",
  messagingSenderId: "1086398192478",
  appId: "1:1086398192478:web:6f9baf18046212a8bccdcf",
  measurementId: "G-984W2PSP81",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
