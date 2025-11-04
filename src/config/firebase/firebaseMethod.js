import { initializeApp } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  getAuth,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "firebase/auth";
import { getFirestore,  collection, addDoc, getDocs, getDoc, doc, setDoc,updateDoc, deleteDoc } from "firebase/firestore";
import { query, where } from "firebase/firestore";
import toast from 'react-hot-toast';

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
      toast.success("Login successful!");
    })
    .catch((error) => {
      const errorCode = error.code;
      const errorMessage = error.message;
      toast.error(errorMessage);
    });
}
async function logout() {  
  return signOut(auth);
  toast.success('Logged out successfully!');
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
  const user = auth.currentUser; 
  
  if (!user) throw new Error("User not logged in");

  try {
    const docRef = await addDoc(collection(db, "events"), {
      title,
      description,
      date,
      userId: user.uid,    
      createdAt: new Date(),
    });
    console.log("Event created with ID:", docRef.id);
    return docRef.id;
  } catch (error) {
    console.error("Error creating event:", error);
    throw error;
  }
}


async function getEventById(eventId) {
  try {
    const docRef = doc(db, "events", eventId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    } else {
      console.log("No such event!");
      return null;
    }
  } catch (error) {
    console.error("Error getting event:", error);
    throw error;
  }
}
async function getEvent() {
  const user = auth.currentUser; // ✅
  if (!user) throw new Error("User not logged in");

  const q = query(collection(db, "events"), where("userId", "==", user.uid)); // ✅

  const querySnapshot = await getDocs(q);
  const events = [];
  querySnapshot.forEach((doc) => {
    const data = doc.data();
    data.id = doc.id;
    events.push(data);
  });

  return events;
}

async function updateEvent(eventId, updatedData) {
  try {
    const eventRef = doc(db, "events", eventId);
    
    const dataToUpdate = {
      ...updatedData,
      updatedAt: new Date(),
    };
    
    await updateDoc(eventRef, dataToUpdate);
    console.log("Event updated successfully!");
    return true;
  } catch (error) {
    console.error("Error updating event:", error);
    throw error;
  }
}

async function deleteEvent(eventId) {
  try {
    const eventRef = doc(db, "events", eventId);
    await deleteDoc(eventRef);
    console.log("Event deleted successfully!");
    return true;
  } catch (error) {
    console.error("Error deleting event:", error);
    throw error;
  }
}

export { register, login, logout, onAuthStateChanged, addEvent, getEvent, getUserProfile, getEventById, updateEvent, deleteEvent }