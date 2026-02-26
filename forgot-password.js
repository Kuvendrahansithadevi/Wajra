import { auth, db } from "./firebaseconfig.js";
import { RecaptchaVerifier, signInWithPhoneNumber, updatePassword } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { collection, query, where, getDocs, doc, updateDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

let confirmationResult;

// Initialize reCAPTCHA
window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
    'size': 'invisible'
});

// PHASE 1: Send OTP for Reset
document.getElementById("sendResetOtpBtn").onclick = async () => {
    const phone = document.getElementById("resetPhone").value;

    try {
        // Optional: Check if the phone exists in Firestore first
        const q = query(collection(db, "users"), where("phone", "==", phone));
        const querySnapshot = await getDocs(q);
        
        if (querySnapshot.empty) {
            alert("This phone number is not registered.");
            return;
        }

        confirmationResult = await signInWithPhoneNumber(auth, phone, window.recaptchaVerifier);
        document.getElementById("phone-step").style.display = "none";
        document.getElementById("reset-step").style.display = "block";
        alert("Reset OTP sent!");
    } catch (error) {
        alert("Error: " + error.message);
    }
};

// PHASE 2: Verify OTP and Update Password
document.getElementById("finishResetBtn").onclick = async () => {
    const code = document.getElementById("resetOtpCode").value;
    const newPass = document.getElementById("newPassword").value;

    try {
        // 1. Confirm OTP
        const result = await confirmationResult.confirm(code);
        const user = result.user;

        // 2. Update Password in Firebase Auth
        await updatePassword(user, newPass);

        // 3. Update Password record in Firestore (optional, for your tracking)
        await updateDoc(doc(db, "users", user.uid), {
            lastPasswordReset: new Date()
        });

        alert("Password updated successfully! Please login.");
        window.location.href = "login.html";
    } catch (error) {
        alert("Reset failed: " + error.message);
    }
};