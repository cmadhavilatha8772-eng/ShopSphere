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
 * Subscribe to user's wishlist in Firestore: wishlist/{userId}/items/{productId}
 */
export function subscribeUserWishlist(userId, onSuccess, onError) {
  if (!userId) return () => {};
  try {
    const itemsCol = collection(db, 'wishlist', userId, 'items');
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
        handleFirestoreError(err, 'subscribe', `wishlist/${userId}/items`);
        if (onError) onError(err);
      }
    );
  } catch (err) {
    if (onError) onError(err);
    return () => {};
  }
}

/**
 * Add item to user's wishlist in Firestore
 */
export async function saveWishlistItemToFirestore(userId, product) {
  if (!userId || !product?.id) return;
  try {
    const itemRef = doc(db, 'wishlist', userId, 'items', String(product.id));
    const wishData = {
      productId: String(product.id),
      id: product.id,
      name: product.name || product.title || 'Product',
      title: product.title || product.name || 'Product',
      price: Number(product.price) || 0,
      originalPrice: Number(product.originalPrice || product.price),
      imageUrl: product.imageUrl || product.image || '',
      image: product.image || product.imageUrl || '',
      category: product.category || 'General',
      brand: product.brand || 'ShopSphere',
      rating: Number(product.rating || 4.5),
      createdAt: new Date().toISOString()
    };
    await setDoc(itemRef, wishData, { merge: true });
  } catch (err) {
    handleFirestoreError(err, 'save', `wishlist/${userId}/items/${product.id}`);
  }
}

/**
 * Remove item from user's wishlist in Firestore
 */
export async function removeWishlistItemFromFirestore(userId, productId) {
  if (!userId || !productId) return;
  try {
    const itemRef = doc(db, 'wishlist', userId, 'items', String(productId));
    await deleteDoc(itemRef);
  } catch (err) {
    handleFirestoreError(err, 'delete', `wishlist/${userId}/items/${productId}`);
  }
}

/**
 * Clear all items from user's wishlist in Firestore
 */
export async function clearWishlistInFirestore(userId) {
  if (!userId) return;
  try {
    const itemsCol = collection(db, 'wishlist', userId, 'items');
    const snap = await getDocs(itemsCol);
    if (!snap.empty) {
      const batch = writeBatch(db);
      snap.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();
    }
  } catch (err) {
    handleFirestoreError(err, 'clear', `wishlist/${userId}/items`);
  }
}
