import { initializeApp } from "firebase/app";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  serverTimestamp,
} from "firebase/firestore";
import { getStorage } from "firebase/storage";

// ✅ Configuración principal
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

// 🔥 Inicialización
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// 📩 Registro con email y contraseña
export const registerUser = async (name, email, password) => {
  const res = await createUserWithEmailAndPassword(auth, email, password);
  const user = res.user;

  // Guardar el nombre visible
  await updateProfile(user, { displayName: name });

  // Guardar datos en Firestore
  await setDoc(doc(db, "users", user.uid), {
    uid: user.uid,
    name,
    email,
    provider: "email",
    createdAt: serverTimestamp(),
    role: "user",
  });

  return user;
};

// 🔐 Login con email y contraseña
export const loginUser = (email, password) => {
  return signInWithEmailAndPassword(auth, email, password);
};

// 🌐 Login con Google (con guardado automático en Firestore)
const googleProvider = new GoogleAuthProvider();
let popupInProgress = false;

export const loginWithGoogle = async () => {
  if (popupInProgress) {
    console.warn("Intento de login con Google ignorado: ya hay un popup activo.");
    return;
  }

  popupInProgress = true;
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    const userRef = doc(db, "users", user.uid);
    const docSnap = await getDoc(userRef);

    const dataToSave = {
      uid: user.uid,
      name: user.displayName || "Sin nombre",
      email: user.email,
      photoURL: user.photoURL || null,
      provider: "google",
      lastLogin: serverTimestamp(),
    };

    // 👇 Si el usuario no existe, se crea con rol "user"
    if (!docSnap.exists()) {
      dataToSave.role = "user";
      dataToSave.createdAt = serverTimestamp();
    }

    await setDoc(userRef, dataToSave, { merge: true });

    console.log("✅ Usuario guardado/actualizado en Firestore:", user.email);
    return user;
  } catch (error) {
    if (error.code === "auth/cancelled-popup-request") {
      console.warn("Popup cancelado o reemplazado por otro intento.");
      return null;
    }

    console.error("Error al iniciar sesión con Google:", error);
    throw error;
  } finally {
    popupInProgress = false;
  }
};

// 🚪 Logout
export const logoutUser = () => signOut(auth);

// 👇 También exportamos helpers si querés usarlos directamente
export {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
};
