import {
  collection,
  doc,
  getDoc,
  getDocs,
  updateDoc,
  onSnapshot
} from 'firebase/firestore';
import { db, handleFirestoreError } from '../firebase';
import { registerNewMemberAtomic, deleteMemberAtomic } from './membershipService';

const USERS_COLLECTION = 'users';

/**
 * Synchronizes user profile with atomic registration safety.
 */
export async function syncUserProfileInFirestore(user, additionalData = {}) {
  if (!user?.uid) return null;
  try {
    const result = await registerNewMemberAtomic(user, additionalData);
    return result.profile;
  } catch (err) {
    if (err.code === 'MEMBER_LIMIT_REACHED' || err.message === 'MEMBER_LIMIT_REACHED') {
      throw err;
    }
    handleFirestoreError(err, 'save', `${USERS_COLLECTION}/${user.uid}`);
    return null;
  }
}

/**
 * Updates an existing user document without changing member counts.
 */
export async function updateUserProfileInFirestore(userId, updates = {}) {
  if (!userId) return null;
  try {
    const userRef = doc(db, USERS_COLLECTION, userId);
    const updatedData = {
      ...updates,
      updatedAt: new Date().toISOString()
    };
    await updateDoc(userRef, updatedData);
    return updatedData;
  } catch (err) {
    handleFirestoreError(err, 'update', `${USERS_COLLECTION}/${userId}`);
    throw err;
  }
}

/**
 * Deletes a user profile and decrements the member counter atomically.
 */
export async function deleteUserAndDecrementCount(userId) {
  return await deleteMemberAtomic(userId);
}

/**
 * Subscribes to all registered users in Firestore.
 */
export function subscribeAllUsers(onSuccess, onError) {
  try {
    const colRef = collection(db, USERS_COLLECTION);
    return onSnapshot(
      colRef,
      (snapshot) => {
        const users = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        onSuccess(users);
      },
      (err) => {
        handleFirestoreError(err, 'subscribe', USERS_COLLECTION);
        if (onError) onError(err);
      }
    );
  } catch (err) {
    if (onError) onError(err);
    return () => {};
  }
}

/**
 * Fetches all registered users one-time.
 */
export async function getAllUsers() {
  try {
    const colRef = collection(db, USERS_COLLECTION);
    const snap = await getDocs(colRef);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (err) {
    handleFirestoreError(err, 'get', USERS_COLLECTION);
    return [];
  }
}
