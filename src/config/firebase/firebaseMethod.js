import { initializeApp } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  getAuth,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "firebase/auth";
import { getFirestore,  collection, addDoc, getDocs, getDoc, doc, setDoc  } from "firebase/firestore";


const firebaseConfig = {
  apiKey: "AIzaSyAh7uC0m-yf7AR7YJZzFz-nq52Si1DmZMA",
  authDomain: "fir-auth-91d52.firebaseapp.com",
  projectId: "fir-auth-91d52",
  storageBucket: "fir-auth-91d52.firebasestorage.app",
  messagingSenderId: "879576988619",
  appId: "1:879576988619:web:5c64680ab1cc685b31944e",
  measurementId: "G-2431G5J4MN"
};


const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

async function register(email, password, fullName) {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;
  
  await setDoc(doc(db, "users", user.uid), {
    fullName,
    email,
    createdAt: new Date(),
  });
  
  return userCredential;
}

async function login(email, password) {
  return signInWithEmailAndPassword(auth, email, password)
    .then((userCredential) => {
      alert("Success");
    })
    .catch((error) => {
      const errorCode = error.code;
      const errorMessage = error.message;
      alert(errorMessage);
    });
}
async function logout() {  
  return signOut(auth);
}

async function getUserProfile(uid) {
  try {
    const docRef = doc(db, "users", uid);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return docSnap.data();
    } else {
      return null;
    }
  } catch (error) {
    console.error("Error getting user profile:", error);
    throw error;
  }
}


async function addEvent(event) {
  const { title, description, date } = event;
  try {
    const docRef = await addDoc(collection(db, "events"), {
      title,
      description,
      date,
      createdAt: new Date(),
    });
    console.log("Event created with ID:", docRef.id);
    return docRef.id;
  } catch (error) {
    console.error("Error creating event:", error);
    throw error;
  }
}
async function getEvent(){
const querySnapshot = await getDocs(collection(db, "events"));
const events = []
querySnapshot.forEach((doc) => {
  const data = doc.data()
  data.id = doc.id
  events.push(data)
});
return events
}


export { register, login, logout, onAuthStateChanged, addEvent, getEvent, getUserProfile }