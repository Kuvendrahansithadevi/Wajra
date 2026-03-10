import { db } from "./firebaseconfig.js";

import {
collection,
query,
where,
getDocs,
getDoc,
addDoc,
doc,
updateDoc,
arrayUnion,
serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

export const sendLinkRequest = async (womanUid, guardianPhone) => {

try {

const womanSnap = await getDoc(doc(db,"users",womanUid));

if(!womanSnap.exists()){
alert("Woman profile not found");
return;
}

const womanName = womanSnap.data().fullName;

const q = query(
collection(db,"users"),
where("phone","==",guardianPhone),
where("role","==","guardian")
);

const querySnapshot = await getDocs(q);

if(querySnapshot.empty){
alert("Guardian not found");
return;
}

const guardianDoc = querySnapshot.docs[0];
const guardianId = guardianDoc.id;

await addDoc(collection(db,"requests"),{
womanId: womanUid,
womanName: womanName,
guardianId: guardianId,
status:"pending",
timestamp: serverTimestamp()
});

alert("Request Sent Successfully");

}catch(error){

console.error(error);
alert("Error sending request");

}

};

export const acceptRequest = async (requestId,womanId,guardianId)=>{

try{

await updateDoc(doc(db,"requests",requestId),{
status:"accepted"
});

await updateDoc(doc(db,"users",womanId),{
guardians: arrayUnion(guardianId)
});

await updateDoc(doc(db,"users",guardianId),{
monitoredUsers: arrayUnion(womanId)
});

alert("Connection Accepted");

}catch(error){

console.error(error);
alert("Error accepting request");

}

};

export const rejectRequest = async (requestId)=>{

try{

await updateDoc(doc(db,"requests",requestId),{
status:"rejected"
});

alert("Request Rejected");

}catch(error){

console.error(error);

}

};
