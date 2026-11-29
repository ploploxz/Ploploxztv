
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
  getAuth,
  GoogleAuthProvider,
  setPersistence,
  browserLocalPersistence
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
  getFirestore
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// Configuración de PloploxzTV
const firebaseConfig = {
  apiKey: "AIzaSyB8fVusNbsEcoI0JaM7vNrNJn1D49U4tI0",
  authDomain: "ploploxztv-2f563.firebaseapp.com",
  projectId: "ploploxztv-2f563",
  storageBucket: "ploploxztv-2f563.firebasestorage.app",
  messagingSenderId: "744126342631",
  appId: "1:744126342631:web:0bffde4fbb5cb7d80f4942"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Autenticación
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

// Mantener la sesión iniciada
setPersistence(auth, browserLocalPersistence);

// Base de datos
const db = getFirestore(app);

export { app, auth, googleProvider, db };

