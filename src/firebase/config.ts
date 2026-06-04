import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getFunctions } from 'firebase/functions';
import { getVertexAI } from '@firebase/vertexai-preview';

const firebaseConfig = {
  apiKey: "AIzaSyDByTlY-koGFhfkEJWd8jbRjXuJqr2ggyA",
  authDomain: "college-placement-portal-4a713.firebaseapp.com",
  projectId: "college-placement-portal-4a713",
  storageBucket: "college-placement-portal-4a713.appspot.com",
  messagingSenderId: "580985975679",
  appId: "1:580985975679:web:e62cc75b464ae9411d604a"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const functions = getFunctions(app);

let vertexAI;
try {
  vertexAI = getVertexAI(app);
} catch (e) {
  console.warn("Vertex AI initialization failed:", e);
}
export { vertexAI };
