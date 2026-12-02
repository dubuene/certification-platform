import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, setPersistence, browserLocalPersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyB6FSiB8sWxOeJCatORYzC_p0LE991bCdw",
  authDomain: "ai-professionals.firebaseapp.com",
  projectId: "ai-professionals",
  storageBucket: "ai-professionals.firebasestorage.app",
  messagingSenderId: "801965907228",
  appId: "1:801965907228:web:edce0fb1b1dc281c7cd2ed9"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

// Enable persistent authentication (survives page refreshes)
setPersistence(auth, browserLocalPersistence)
  .catch((error) => console.error("Persistence error:", error));

export const db = getFirestore(app);
export const storage = getStorage(app);

export const googleProvider = new GoogleAuthProvider();

export default app;
