import {
  doc,
  getDoc,
  setDoc,
  collection,
  getDocs,
  onSnapshot,
  runTransaction
} from 'firebase/firestore';
import { db, handleFirestoreError } from '../firebase';

export const SYSTEM_CONFIG_DOC = 'system/config';
export const MAX_MEMBERS_CAP = 100;

/**
 * Subscribes to real-time membership configuration in Firestore
 */
export function subscribeMembershipConfig(onSuccess, onError) {
  try {
    const configRef = doc(db, 'system', 'config');
    return onSnapshot(
      configRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          onSuccess({
            memberCount: typeof data.memberCount === 'number' ? data.memberCount : 0,
            maxMembers: typeof data.maxMembers === 'number' ? data.maxMembers : MAX_MEMBERS_CAP,
            updatedAt: data.updatedAt || null,
            isFull: (data.memberCount || 0) >= (data.maxMembers || MAX_MEMBERS_CAP),
            availableSlots: Math.max(0, (data.maxMembers || MAX_MEMBERS_CAP) - (data.memberCount || 0))
          });
        } else {
          // Default uninitialized state
          onSuccess({
            memberCount: 0,
            maxMembers: MAX_MEMBERS_CAP,
            updatedAt: null,
            isFull: false,
            availableSlots: MAX_MEMBERS_CAP
          });
        }
      },
      (err) => {
        handleFirestoreError(err, 'subscribe', SYSTEM_CONFIG_DOC);
        if (onError) onError(err);
      }
    );
  } catch (err) {
    if (onError) onError(err);
    return () => {};
  }
}

/**
 * Gets the current membership configuration from Firestore
 */
export async function getMembershipConfig() {
  try {
    const configRef = doc(db, 'system', 'config');
    const snap = await getDoc(configRef);
    if (snap.exists()) {
      const data = snap.data();
      const memberCount = typeof data.memberCount === 'number' ? data.memberCount : 0;
      const maxMembers = typeof data.maxMembers === 'number' ? data.maxMembers : MAX_MEMBERS_CAP;
      return {
        memberCount,
        maxMembers,
        isFull: memberCount >= maxMembers,
        availableSlots: Math.max(0, maxMembers - memberCount)
      };
    }
    return {
      memberCount: 0,
      maxMembers: MAX_MEMBERS_CAP,
      isFull: false,
      availableSlots: MAX_MEMBERS_CAP
    };
  } catch (err) {
    handleFirestoreError(err, 'get', SYSTEM_CONFIG_DOC);
    return {
      memberCount: 0,
      maxMembers: MAX_MEMBERS_CAP,
      isFull: false,
      availableSlots: MAX_MEMBERS_CAP
    };
  }
}

/**
 * Registers a new member atomically.
 * If user already exists: updates profile without incrementing member count.
 * If user is new: enforces memberCount < maxMembers (100) inside an atomic transaction.
 */
export async function registerNewMemberAtomic(authUser, additionalData = {}) {
  if (!authUser?.uid) {
    throw new Error('Valid authenticated user is required for registration.');
  }

  const userRef = doc(db, 'users', authUser.uid);
  const configRef = doc(db, 'system', 'config');

  try {
    const result = await runTransaction(db, async (transaction) => {
      const userDoc = await transaction.get(userRef);
      const configDoc = await transaction.get(configRef);

      let currentCount = 0;
      let maxMembers = MAX_MEMBERS_CAP;

      if (configDoc.exists()) {
        const configData = configDoc.data();
        currentCount = typeof configData.memberCount === 'number' ? configData.memberCount : 0;
        maxMembers = typeof configData.maxMembers === 'number' ? configData.maxMembers : MAX_MEMBERS_CAP;
      }

      // Check if user already exists
      if (userDoc.exists()) {
        const existingData = userDoc.data();
        const updatedProfile = {
          ...existingData,
          displayName: authUser.displayName || additionalData.displayName || existingData.displayName || 'Customer',
          updatedAt: new Date().toISOString(),
          ...additionalData
        };
        transaction.set(userRef, updatedProfile, { merge: true });
        return {
          isNew: false,
          memberCount: currentCount,
          maxMembers,
          profile: updatedProfile
        };
      }

      // Check registration cap
      if (currentCount >= maxMembers) {
        const limitError = new Error('MEMBER_LIMIT_REACHED');
        limitError.code = 'MEMBER_LIMIT_REACHED';
        limitError.memberCount = currentCount;
        limitError.maxMembers = maxMembers;
        throw limitError;
      }

      // Increment count & register user
      const newCount = currentCount + 1;
      const isAdminEmail =
        authUser.email === 'admin@shopsphere.com' ||
        authUser.email === 'cmadhavilatha8772@gmail.com' ||
        authUser.email?.toLowerCase().includes('admin');

      const newProfile = {
        uid: authUser.uid,
        id: authUser.uid,
        email: authUser.email || '',
        displayName:
          authUser.displayName ||
          additionalData.displayName ||
          additionalData.fullName ||
          authUser.email?.split('@')[0] ||
          'Customer',
        role: additionalData.role || (isAdminEmail ? 'ADMIN' : 'USER'),
        plan: additionalData.plan || 'Free',
        provider: authUser.providerData?.[0]?.providerId || additionalData.provider || 'password',
        memberNumber: newCount,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ...additionalData
      };

      transaction.set(userRef, newProfile);
      transaction.set(
        configRef,
        {
          memberCount: newCount,
          maxMembers,
          updatedAt: new Date().toISOString()
        },
        { merge: true }
      );

      return {
        isNew: true,
        memberCount: newCount,
        maxMembers,
        profile: newProfile
      };
    });

    return result;
  } catch (err) {
    if (err.code === 'MEMBER_LIMIT_REACHED' || err.message === 'MEMBER_LIMIT_REACHED') {
      throw err;
    }
    handleFirestoreError(err, 'write', `users/${authUser.uid}`);
    throw err;
  }
}

/**
 * Atomically deletes a user and decrements the member count.
 */
export async function deleteMemberAtomic(userId) {
  if (!userId) return false;

  const userRef = doc(db, 'users', userId);
  const configRef = doc(db, 'system', 'config');

  try {
    return await runTransaction(db, async (transaction) => {
      const userDoc = await transaction.get(userRef);
      const configDoc = await transaction.get(configRef);

      if (!userDoc.exists()) {
        return { success: false, message: 'User not found' };
      }

      transaction.delete(userRef);

      if (configDoc.exists()) {
        const currentCount = configDoc.data().memberCount || 1;
        const newCount = Math.max(0, currentCount - 1);
        transaction.set(
          configRef,
          {
            memberCount: newCount,
            maxMembers: configDoc.data().maxMembers || MAX_MEMBERS_CAP,
            updatedAt: new Date().toISOString()
          },
          { merge: true }
        );
      }

      return { success: true, userId };
    });
  } catch (err) {
    handleFirestoreError(err, 'delete', `users/${userId}`);
    throw err;
  }
}

/**
 * Reconciles and synchronizes the exact member count from unique users in Firestore.
 */
export async function reconcileMemberCount() {
  try {
    const usersSnap = await getDocs(collection(db, 'users'));
    const actualCount = usersSnap.size;
    const configRef = doc(db, 'system', 'config');

    await setDoc(
      configRef,
      {
        memberCount: actualCount,
        maxMembers: MAX_MEMBERS_CAP,
        updatedAt: new Date().toISOString()
      },
      { merge: true }
    );

    return {
      success: true,
      memberCount: actualCount,
      maxMembers: MAX_MEMBERS_CAP
    };
  } catch (err) {
    handleFirestoreError(err, 'write', SYSTEM_CONFIG_DOC);
    throw err;
  }
}
