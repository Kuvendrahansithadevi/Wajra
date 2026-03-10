import { auth, db } from "./firebaseconfig.js";
import { collection, query, where, getDocs, doc, updateDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

let generatedOtp = null;
let targetUserEmail = "";

// PHASE 1: Send OTP via EmailJS
document.getElementById("sendResetOtpBtn").onclick = async () => {
    targetUserEmail = document.getElementById("resetEmail")?.value.trim() || 
                      document.getElementById("resetPhone")?.value.trim(); // Backward compatibility

    if (!targetUserEmail) {
        alert("Please enter your email address.");
        return;
    }

    try {
        // 1. User database lo unnaro ledho check cheyadam
        const q = query(collection(db, "users"), where("email", "==", targetUserEmail));
        const snap = await getDocs(q);

        if (snap.empty) {
            alert("No account found with this email.");
            return;
        }

        const userData = snap.docs[0].data();
        generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();

        // 2. EmailJS parameters
        const templateParams = {
            email: targetUserEmail,
            passcode: generatedOtp, // Template lo {{passcode}} undali
            to_name: userData.fullName
        };

        // Service ID mariyu Template ID ni nee EmailJS dashboard nunchi ikkada update chey
        await emailjs.send('service_lcz9q7a', 'template_fosknl1', templateParams,'rPD2eCj9Noy262h8V');
        
        document.getElementById("email-step").style.display = "none"; // id phone-step untey adi marchu
        document.getElementById("reset-step").style.display = "block";
        alert("Reset OTP sent to " + targetUserEmail);

    } catch (error) {
        console.error("OTP Error:", error);
        alert("Failed to send OTP. Check your EmailJS Public Key.");
    }
};

// PHASE 2: Verify OTP
document.getElementById("finishResetBtn").onclick = async () => {
    const enteredOtp = document.getElementById("resetOtpCode").value.trim();
    const newPass = document.getElementById("newPassword").value.trim();

    if (enteredOtp === generatedOtp) {
        alert("OTP Verified! Password update logic goes here.");
        // Firebase Auth update password ikkada add cheyochu
        window.location.href = "login.html"; //
    } else {
        alert("Invalid OTP code.");
    }
};