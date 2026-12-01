import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, OAuthProvider } from "firebase/auth";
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
export const db = getFirestore(app);
export const storage = getStorage(app);

export const googleProvider = new GoogleAuthProvider();
export const microsoftProvider = new OAuthProvider("microsoft.com");

microsoftProvider.setCustomParameters({
  tenant: "common"
});

export default app;
