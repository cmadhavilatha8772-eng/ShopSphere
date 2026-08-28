import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyCtueBqiNOWvdYo6Q9TGYDjp5aLtbrhkgU",
  authDomain: "shopsphere-aae26.firebaseapp.com",
  projectId: "shopsphere-aae26",
  storageBucket: "shopsphere-aae26.firebasestorage.app",
  messagingSenderId: "99442435752",
  appId: "1:99442435752:web:07e71368a03a4ac678049d"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

/**
 * Uploads a product image to Firebase Storage scoped to users/{uid}/products/{productId}/{fileName}
 */
export async function uploadProductImage(userId, productId, file) {
  const sanitizedName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const path = `users/${userId}/products/${productId}/${Date.now()}_${sanitizedName}`;
  const storageRef = ref(storage, path);
  const metadata = {
    contentType: file.type,
  };
  const snapshot = await uploadBytes(storageRef, file, metadata);
  const downloadUrl = await getDownloadURL(snapshot.ref);
  return { downloadUrl, storagePath: path };
}

/**
 * Uploads a category image to Firebase Storage scoped to users/{uid}/categories/{categoryId}/{fileName}
 */
export async function uploadCategoryImage(userId, categoryId, file) {
  const sanitizedName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const path = `users/${userId}/categories/${categoryId}/${Date.now()}_${sanitizedName}`;
  const storageRef = ref(storage, path);
  const metadata = {
    contentType: file.type,
  };
  const snapshot = await uploadBytes(storageRef, file, metadata);
  const downloadUrl = await getDownloadURL(snapshot.ref);
  return { downloadUrl, storagePath: path };
}

export function handleFirestoreError(error, operationType, path) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
    },
    operationType,
    path
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  return errInfo;
}

export default app;

