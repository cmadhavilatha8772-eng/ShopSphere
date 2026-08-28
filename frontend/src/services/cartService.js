import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  writeBatch,
  onSnapshot
} from 'firebase/firestore';
import { db, handleFirestoreError } from '../firebase';

/**
 * Subscribe to user's cart in Firestore: cart/{userId}/items/{productId}
 */
export function subscribeUserCart(userId, onSuccess, onError) {
  if (!userId) return () => {};
  try {
    const itemsCol = collection(db, 'cart', userId, 'items');
    return onSnapshot(
      itemsCol,
      (snapshot) => {
        const items = snapshot.docs.map((d) => ({
          productId: d.id,
          ...d.data()
        }));
        onSuccess(items);
      },
      (err) => {
        handleFirestoreError(err, 'subscribe', `cart/${userId}/items`);
        if (onError) onError(err);
      }
    );
  } catch (err) {
    if (onError) onError(err);
    return () => {};
  }
}

/**
 * Add or update item in user's cart in Firestore
 */
export async function saveCartItemToFirestore(userId, item) {
  if (!userId || !item?.productId) return;
  try {
    const itemRef = doc(db, 'cart', userId, 'items', String(item.productId));
    const cartData = {
      productId: String(item.productId),
      name: item.name || item.title || item.productName || 'Product',
      productName: item.name || item.title || item.productName || 'Product',
      price: Number(item.price) || 0,
      imageUrl: item.imageUrl || item.image || '',
      quantity: Number(item.quantity) || 1,
      createdAt: item.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    await setDoc(itemRef, cartData, { merge: true });
  } catch (err) {
    handleFirestoreError(err, 'save', `cart/${userId}/items/${item.productId}`);
  }
}

/**
 * Remove item from user's cart in Firestore
 */
export async function removeCartItemFromFirestore(userId, productId) {
  if (!userId || !productId) return;
  try {
    const itemRef = doc(db, 'cart', userId, 'items', String(productId));
    await deleteDoc(itemRef);
  } catch (err) {
    handleFirestoreError(err, 'delete', `cart/${userId}/items/${productId}`);
  }
}

/**
 * Clear all items in user's cart in Firestore
 */
export async function clearCartInFirestore(userId) {
  if (!userId) return;
  try {
    const itemsCol = collection(db, 'cart', userId, 'items');
    const snap = await getDocs(itemsCol);
    if (!snap.empty) {
      const batch = writeBatch(db);
      snap.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();
    }
  } catch (err) {
    handleFirestoreError(err, 'clear', `cart/${userId}/items`);
  }
}
