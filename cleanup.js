import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, deleteDoc, doc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDByTlY-koGFhfkEJWd8jbRjXuJqr2ggyA",
  authDomain: "college-placement-portal-4a713.firebaseapp.com",
  projectId: "college-placement-portal-4a713",
  storageBucket: "college-placement-portal-4a713.firebasestorage.app",
  messagingSenderId: "580985975679",
  appId: "1:580985975679:web:e62cc75b464ae9411d604a"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const KEEP_NAMES = [
  "Rahul Kumar",
  "Priya Sharma",
  "Karthik Reddy",
  "Anjali Verma",
  "Rohit Singh",
  "Sneha Patel"
];

async function cleanup() {
  console.log("Starting cleanup...");
  let deletedCount = 0;
  
  const usersSnap = await getDocs(collection(db, 'users'));
  for (const userDoc of usersSnap.docs) {
    const data = userDoc.data();
    if (data.role === 'student' && !KEEP_NAMES.includes(data.name)) {
      await deleteDoc(doc(db, 'users', userDoc.id));
      deletedCount++;
      console.log(`Deleted user: ${data.name || userDoc.id}`);
    }
  }

  const studentsSnap = await getDocs(collection(db, 'students'));
  for (const studentDoc of studentsSnap.docs) {
    const data = studentDoc.data();
    if (!KEEP_NAMES.includes(data.name)) {
      await deleteDoc(doc(db, 'students', studentDoc.id));
      deletedCount++;
      console.log(`Deleted student: ${data.name || studentDoc.id}`);
    }
  }

  console.log(`Cleanup complete! Deleted ${deletedCount} documents.`);
  process.exit(0);
}

cleanup().catch(err => {
  console.error(err);
  process.exit(1);
});
