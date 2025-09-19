// src/firebase.js
import { initializeApp, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyC94Jyt_bMWfHEl-ZyElY8clJC0oN6uw0o",
  authDomain: "to-do-app-79014.firebaseapp.com",
  databaseURL: "https://to-do-app-79014-default-rtdb.firebaseio.com",
  projectId: "to-do-app-79014",
  storageBucket: "to-do-app-79014.firebasestorage.app",
  messagingSenderId: "330911128193",
  appId: "1:330911128193:web:41564a0ef6e0d1b1794b80",
  measurementId: "G-BYREDX0N9V"
};
// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export Firestore & Auth
export const db = getFirestore(app);
export const auth = getAuth(app);

// 🔍 Debug: Confirm project ID and logged-in user
console.log("🔥 Firebase project ID:", app.options.projectId);
console.log("👤 Current user UID:", auth.currentUser?.uid ?? "No user logged in");
