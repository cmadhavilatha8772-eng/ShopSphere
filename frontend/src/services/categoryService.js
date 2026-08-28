import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  onSnapshot
} from 'firebase/firestore';
import { db, handleFirestoreError } from '../firebase';
import { categories as staticCategories } from '../data/products';

const CATEGORIES_COLLECTION = 'categories';

export function subscribeCategories(onSuccess, onError) {
  try {
    const colRef = collection(db, CATEGORIES_COLLECTION);
    return onSnapshot(
      colRef,
      (snapshot) => {
        if (snapshot.empty) {
          onSuccess(staticCategories.map(name => ({
            id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            name,
            description: `Shop top rated ${name} deals`,
            imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60'
          })), true);
        } else {
          const cats = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
          onSuccess(cats, false);
        }
      },
      (err) => {
        handleFirestoreError(err, 'subscribe', CATEGORIES_COLLECTION);
        if (onError) onError(err);
      }
    );
  } catch (err) {
    if (onError) onError(err);
    return () => {};
  }
}

export async function addCategoryToFirestore(categoryData) {
  try {
    const id = categoryData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const docRef = doc(db, CATEGORIES_COLLECTION, id);
    const newCat = {
      id,
      name: categoryData.name,
      description: categoryData.description || `Browse ${categoryData.name}`,
      imageUrl: categoryData.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    await setDoc(docRef, newCat);
    return { success: true, category: newCat };
  } catch (err) {
    handleFirestoreError(err, 'create', CATEGORIES_COLLECTION);
    throw err;
  }
}

export async function deleteCategoryFromFirestore(id) {
  try {
    const docRef = doc(db, CATEGORIES_COLLECTION, id);
    await deleteDoc(docRef);
    return { success: true };
  } catch (err) {
    handleFirestoreError(err, 'delete', `${CATEGORIES_COLLECTION}/${id}`);
    throw err;
  }
}
