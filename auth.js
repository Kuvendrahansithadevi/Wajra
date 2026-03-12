import { auth, db } from "./firebaseconfig.js";
import { signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

export const loginUser = async (email, password) => {
    try {
        // 1. Database lo user email tho search chesthunnam
        const { collection, query, where, getDocs } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
        
        const q = query(collection(db, "users"), where("email", "==", email));
        const snap = await getDocs(q);

        if (snap.empty) {
            return { success: false, message: "User not found." };
        }

        const userData = snap.docs[0].data();

        // 2. Database password tho manam enter chesina password ni check chesthunnam
        if (userData.password === password) {
            // Success! (Note: Auth login ikkada avasaram ledu if you rely on Firestore roles)
            return { 
                success: true, 
                role: userData.role, 
                name: userData.fullName 
            };
        } else {
            return { success: false, message: "Incorrect password." };
        }

    } catch (error) {
        return { success: false, message: error.message };
    }
};