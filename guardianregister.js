import { auth, db } from "./firebaseconfig.js";
import { createUserWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { doc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

let gGeneratedOtp = null;

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

// Step 1: Send OTP via EmailJS
document.getElementById("gSendOtpBtn").onclick = async () => {
    const email = document.getElementById("gEmail").value.trim();
    const name = document.getElementById("gName").value.trim();
    
    if (!email || !name) return alert("Please enter Name and Email.");

    gGeneratedOtp = generateOTP();

    const templateParams = {
        email: email,             // Matches {{email}} in your template
        passcode: gGeneratedOtp,    // Matches {{passcode}} in your template
        to_name: name
    };

    try {
        // Use your verified Service and Template IDs
        await emailjs.send('service_lcz9q7a', 'template_fosknl1', templateParams, 'rPD2eCj9Noy262h8V');
        
        document.getElementById("details-section").style.display = "none";
        document.getElementById("g-otp-section").style.display = "block";
        alert("OTP sent to Guardian email!");
    } catch (err) {
        console.error("EmailJS Error:", err);
        alert("Failed to send OTP. Check your EmailJS settings.");
    }
};

// Step 2: Verify and Save to Firestore
document.getElementById("gVerifyBtn").onclick = async () => {
    const enteredOtp = document.getElementById("gOtpInput").value.trim();
    
    if (enteredOtp !== gGeneratedOtp) {
        alert("Invalid OTP. Please check your email.");
        return;
    }

    const email = document.getElementById("gEmail").value.trim();
    const pass = document.getElementById("gPass").value.trim();

    try {
        // Create Firebase Auth account
        const userCred = await createUserWithEmailAndPassword(auth, email, pass);

        // Save as 'guardian' in Firestore
        await setDoc(doc(db, "users", userCred.user.uid), {
            uid: userCred.user.uid,
            fullName: document.getElementById("gName").value.trim(),
            email: email,
            phone: document.getElementById("gPhone").value.trim(),
            role: "guardian", // CRITICAL for dashboard routing
            createdAt: serverTimestamp()
        });

        alert("Guardian Registered successfully!");
        window.location.href = "guardian-dashboard.html";
    } catch (err) {
        alert("Error: " + err.message);
    }
};