import { db } from "./firebaseconfig.js";
import { 
    collection, 
    query, 
    where, 
    getDocs, 
    addDoc, 
    doc, 
    updateDoc, 
    arrayUnion, 
    serverTimestamp 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

/**
 * 1. SEND REQUEST (Woman Side)
 * Finds a guardian by phone and creates a pending request.
 */
export const sendLinkRequest = async (womanUid, womanName, guardianPhone) => {
    try {
        console.log("Searching for Guardian with phone:", guardianPhone);
        
        // Find the Guardian document
        const q = query(
            collection(db, "users"), 
            where("phone", "==", guardianPhone), 
            where("role", "==", "guardian")
        );
        
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            alert("Error: No Guardian found with this exact phone number.");
            return;
        }

        const guardianDoc = querySnapshot.docs[0];
        const guardianId = guardianDoc.id;

        // Create the request document
        await addDoc(collection(db, "requests"), {
            womanId: womanUid,
            womanName: womanName,
            guardianId: guardianId,
            status: "pending",
            timestamp: serverTimestamp()
        });

        console.log("Request created for Guardian ID:", guardianId);
        alert("Request sent successfully!");
        
    } catch (error) {
        console.error("Linking Error (Send):", error);
        alert("Failed to send request: " + error.message);
    }
};

/**
 * 2. ACCEPT REQUEST (Guardian Side)
 * Updates status to 'accepted' and links both users in the 'users' collection.
 */
export const acceptRequest = async (requestId, womanId, guardianId) => {
    try {
        console.log("Accepting request:", requestId);

        // Update the request document status
        await updateDoc(doc(db, "requests", requestId), { 
            status: "accepted" 
        });

        // Add the Guardian's UID to the Woman's list
        await updateDoc(doc(db, "users", womanId), {
            guardians: arrayUnion(guardianId)
        });

        // Add the Woman's UID to the Guardian's list
        await updateDoc(doc(db, "users", guardianId), {
            monitoredUsers: arrayUnion(womanId)
        });

        console.log("Database updated: Woman and Guardian are now linked.");
        alert("Connection Accepted! You are now monitoring this user.");
        
    } catch (error) {
        console.error("Linking Error (Accept):", error);
        alert("Error accepting request: " + error.message);
    }
};

/**
 * 3. REJECT REQUEST (Guardian Side)
 * Simply sets the status to rejected.
 */
export const rejectRequest = async (requestId) => {
    try {
        console.log("Rejecting request:", requestId);
        
        await updateDoc(doc(db, "requests", requestId), { 
            status: "rejected" 
        });

        alert("Request rejected.");
        
    } catch (error) {
        console.error("Linking Error (Reject):", error);
        alert("Error rejecting request.");
    }
};