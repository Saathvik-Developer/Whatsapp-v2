import firebase from "firebase";

const firebaseConfig = {
  apiKey: "AIzaSyAb3dwCAF0HAqDKHKbbfKr9kSjS0w-E6TQ",
  authDomain: "whatsapp-v2-6d36f.firebaseapp.com",
  projectId: "whatsapp-v2-6d36f",
  storageBucket: "whatsapp-v2-6d36f.appspot.com",
  messagingSenderId: "314279352893",
  appId: "1:314279352893:web:8968cc457aaefd02aca854",
  measurementId: "G-HNK149NRNL",
};
const app = !firebase.apps.length
  ? firebase.initializeApp(firebaseConfig)
  : firebase.app();
const db = app.firestore();
const auth = app.auth();
const provider = new firebase.auth.GoogleAuthProvider();
export { db, auth, provider };