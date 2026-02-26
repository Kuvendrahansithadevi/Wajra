import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyD5sZJpuEpvq75ZQrhwGmi_VuPfiQzSS1U",
  authDomain: "wajra-9688b.firebaseapp.com",
  projectId: "wajra-9688b",
  storageBucket: "wajra-9688b.firebasestorage.app",
  messagingSenderId: "298999528488",
  appId: "1:298999528488:web:7e98fd4d041e0696cb491d"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);