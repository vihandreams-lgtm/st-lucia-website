import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyCuuowh6vmEv-G84C3avEvUqsWa5WBGEUs",
  authDomain: "st-lucia-website.firebaseapp.com",
  projectId: "st-lucia-website",
  storageBucket: "st-lucia-website.firebasestorage.app",
  messagingSenderId: "402725646845",
  appId: "1:402725646845:web:27655af68794727d492994"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);