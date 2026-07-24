import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyBvvazYDQV1qOoN_5f4RvAVmosB2KhGK_4",
  authDomain: "shopswift-4be10.firebaseapp.com",
  databaseURL: "https://shopswift-4be10-default-rtdb.firebaseio.com",
  projectId: "shopswift-4be10",
  storageBucket: "shopswift-4be10.firebasestorage.app",
  messagingSenderId: "1061047685666",
  appId: "1:1061047685666:web:22c76ec760e93d2defb07b"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

const db = getDatabase(app);

export { db };
