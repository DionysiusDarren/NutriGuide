// Import the functions you need from the SDKs you need
import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBAuZvx_paegYoKdkRNq36jILu7-8NIQA4",
  authDomain: "nutriguide-c9736.firebaseapp.com",
  projectId: "nutriguide-c9736",
  storageBucket: "nutriguide-c9736.firebasestorage.app",
  messagingSenderId: "536535926843",
  appId: "1:536535926843:web:b82deb78a371f65e9c341e",
  measurementId: "G-RVE4HNXHV6"
};

// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = getFirestore(app);