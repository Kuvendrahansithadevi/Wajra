import { auth, db } from "./firebaseconfig.js";
import { 
    RecaptchaVerifier, 
    signInWithPhoneNumber, 
    createUserWithEmailAndPassword 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { doc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

let confirmationResult;

// Initialize Invisible reCAPTCHA
window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
    'size': 'invisible'
});

// Step 1: Send OTP to Woman's Phone
document.getElementById("sendOtpBtn").onclick = async () => {
    const phoneNumber = document.getElementById("regPhone").value.trim();

    try {
        confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, window.recaptchaVerifier);
        document.getElementById("details-section").style.display = "none";
        document.getElementById("otp-section").style.display = "block";
        alert("Verification code sent to your phone.");
    } catch (error) {
        console.error("SMS Error:", error);
        alert("Failed to send OTP. Ensure phone number is in international format (+91...)");
    }
};

// Step 2: Verify OTP and Create Woman Profile
document.getElementById("verifyBtn").onclick = async () => {
    const code = document.getElementById("otpInput").value.trim();
    const email = document.getElementById("regEmail").value.trim();
    const pass = document.getElementById("regPass").value.trim();
    const name = document.getElementById("regName").value.trim();

    try {
        // Confirm OTP
        await confirmationResult.confirm(code);
        
        // Create Auth Account
        const userCred = await createUserWithEmailAndPassword(auth, email, pass);
        
        // Save to Firestore with 'woman' role
        await setDoc(doc(db, "users", userCred.user.uid), {
            uid: userCred.user.uid,
            fullName: name,
            email: email,
            phone: document.getElementById("regPhone").value.trim(),
            role: "woman",
            status: "active",
            createdAt: serverTimestamp()
        });

        alert("Woman Account Created Successfully!");
        window.location.href = "woman-dashboard.html";
    } catch (error) {
        alert("Registration failed: " + error.message);
    }
};