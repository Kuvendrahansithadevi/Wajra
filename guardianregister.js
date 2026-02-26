import { auth, db } from "./firebaseconfig.js";
import { 
    RecaptchaVerifier, 
    signInWithPhoneNumber, 
    createUserWithEmailAndPassword 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { doc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

let gConfirmation;

// Initialize Invisible reCAPTCHA
window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
    'size': 'invisible'
});

// Step 1: Send OTP to Guardian's Phone
document.getElementById("gSendOtpBtn").onclick = async () => {
    const gPhone = document.getElementById("gPhone").value.trim();

    try {
        gConfirmation = await signInWithPhoneNumber(auth, gPhone, window.recaptchaVerifier);
        document.getElementById("details-section").style.display = "none";
        document.getElementById("g-otp-section").style.display = "block";
        alert("Guardian verification code sent.");
    } catch (error) {
        alert("Error: " + error.message);
    }
};

// Step 2: Verify OTP and Create Guardian Profile
document.getElementById("gVerifyBtn").onclick = async () => {
    const code = document.getElementById("gOtpInput").value.trim();
    const email = document.getElementById("gEmail").value.trim();
    const pass = document.getElementById("gPass").value.trim();

    try {
        await gConfirmation.confirm(code);
        
        const userCred = await createUserWithEmailAndPassword(auth, email, pass);
        
        // Save to Firestore with 'guardian' role
        await setDoc(doc(db, "users", userCred.user.uid), {
            uid: userCred.user.uid,
            fullName: document.getElementById("gName").value.trim(),
            email: email,
            phone: document.getElementById("gPhone").value.trim(),
            role: "guardian",
            createdAt: serverTimestamp()
        });

        alert("Guardian Account Created Successfully!");
        window.location.href = "guardian-dashboard.html";
    } catch (error) {
        alert("Registration failed: " + error.message);
    }
};