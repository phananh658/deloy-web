import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth, GoogleAuthProvider } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";

// Config Firebase của bạn
const firebaseConfig = {
  apiKey: "AIzaSyAiK1pjXwQFl7q-pbV_w_djwmlmb7s0e8Y",
  authDomain: "phan-anh-32989.firebaseapp.com",
  projectId: "phan-anh-32989",
  storageBucket: "phan-anh-32989.firebasestorage.app",
  messagingSenderId: "900663432207",
  appId: "1:900663432207:web:30bf0b30f923af90e8ff7a",
  measurementId: "G-7JLCK0Y055"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();
const db = getDatabase(app);

export { auth, provider, db };
