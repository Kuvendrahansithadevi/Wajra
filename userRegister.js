import { auth, db } from "./firebaseconfig.js";
import { createUserWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { doc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// Global variable to store the generated code for comparison
let generatedOtp = null;

// 1. Function to generate a random 6-digit OTP
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

// 2. Step 1: Send OTP via EmailJS
document.getElementById("sendOtpBtn").onclick = async () => {
    const email = document.getElementById("regEmail").value.trim();
    const name = document.getElementById("regName").value.trim();
    
    if (!email || !name) {
        alert("Please fill in your Name and Email first.");
        return;
    }

    // Generate the code
    generatedOtp = generateOTP();

    // Prepare parameters for your EmailJS Template
    // NOTE: 'passcode' and 'email' must match the {{passcode}} and {{email}} in your template
    const templateParams = {
        email: email,             // This fills your {{email}} field
        passcode: generatedOtp,    // This fills your {{passcode}} field
        to_name: name              // Optional: if you add {{to_name}} to your template
    };

    try {
        // REPLACE THESE WITH YOUR ACTUAL IDs FROM EMAILJS
        await emailjs.send('service_lcz9q7a', 'template_fosknl1', templateParams, 'rPD2eCj9Noy262h8V');
        
        // Hide details, show OTP input
        document.getElementById("details-section").style.display = "none";
        document.getElementById("otp-section").style.display = "block";
        
        alert("A verification code has been sent to " + email);
    } catch (err) {
        console.error("Email Error:", err);
        alert("Failed to send Email OTP. Check your EmailJS Service/Template IDs.");
    }
};

// 3. Step 2: Verify OTP and Register in Firebase
document.getElementById("verifyBtn").onclick = async () => {
    const enteredOtp = document.getElementById("otpInput").value.trim();
    const email = document.getElementById("regEmail").value.trim();
    const pass = document.getElementById("regPass").value.trim();
    const name = document.getElementById("regName").value.trim();

    // Check if OTP matches
    if (enteredOtp !== generatedOtp) {
        alert("Invalid OTP code. Please check your email and try again.");
        return;
    }

    try {
        // A. Create the User in Firebase Authentication
        const userCred = await createUserWithEmailAndPassword(auth, email, pass);

        // B. Save User Profile to Firestore
        await setDoc(doc(db, "users", userCred.user.uid), {
            uid: userCred.user.uid,
            fullName: name,
            email: email,
            phone: document.getElementById("regPhone").value, // We keep this for the SOS feature
            role: "woman",
            createdAt: serverTimestamp()
        });

        alert("Registration Successful!");
        window.location.href = "women-dashboard.html";

    } catch (err) {
        console.error("Auth Error:", err);
        alert("Registration Failed: " + err.message);
    }
};