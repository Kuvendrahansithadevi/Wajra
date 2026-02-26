import { auth, db } from "./firebaseconfig.js";
import { signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

export const loginUser = async (email, password) => {
    try {
        // 1. Sign in with Firebase Auth
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const uid = userCredential.user.uid;

        // 2. Get the user's role from Firestore
        const userDoc = await getDoc(doc(db, "users", uid));
        
        if (userDoc.exists()) {
            const userData = userDoc.data();
            // Return success and the role (woman or guardian)
            return { 
                success: true, 
                role: userData.role, 
                name: userData.fullName 
            };
        } else {
            return { success: false, message: "User data not found in database." };
        }
    } catch (error) {
        // Handle wrong password or email errors
        return { success: false, message: error.message };
    }
};