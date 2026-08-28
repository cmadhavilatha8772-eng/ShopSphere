import {
  collection,
  doc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot
} from 'firebase/firestore';
import { db, handleFirestoreError } from '../firebase';

const COUPONS_COLLECTION = 'coupons';

export const INITIAL_COUPONS = [
  { id: 'SAVE20', code: 'SAVE20', discount: 20, discountPercentage: 20, minimumOrderAmount: 1000, active: true },
  { id: 'WELCOME10', code: 'WELCOME10', discount: 10, discountPercentage: 10, minimumOrderAmount: 500, active: true },
  { id: 'SPHERE50', code: 'SPHERE50', discount: 50, discountPercentage: 50, minimumOrderAmount: 5000, active: true },
  { id: 'FESTIVE15', code: 'FESTIVE15', discount: 15, discountPercentage: 15, minimumOrderAmount: 1500, active: true }
];

export function subscribeCoupons(onSuccess, onError) {
  try {
    const colRef = collection(db, COUPONS_COLLECTION);
    return onSnapshot(
      colRef,
      (snapshot) => {
        if (snapshot.empty) {
          onSuccess(INITIAL_COUPONS, true);
        } else {
          const coupons = snapshot.docs.map((d) => ({
            id: d.id,
            ...d.data()
          }));
          onSuccess(coupons, false);
        }
      },
      (err) => {
        handleFirestoreError(err, 'subscribe', COUPONS_COLLECTION);
        if (onError) onError(err);
      }
    );
  } catch (err) {
    if (onError) onError(err);
    return () => {};
  }
}

export async function addCouponToFirestore(couponData) {
  try {
    const code = couponData.code.toUpperCase().trim();
    const docRef = doc(db, COUPONS_COLLECTION, code);
    const newCoupon = {
      id: code,
      code,
      discount: Number(couponData.discountPercentage || couponData.discount || 15),
      discountPercentage: Number(couponData.discountPercentage || couponData.discount || 15),
      minimumOrderAmount: Number(couponData.minimumOrderAmount || 0),
      active: true,
      status: 'Active',
      createdAt: new Date().toISOString()
    };
    await setDoc(docRef, newCoupon);
    return { success: true, coupon: newCoupon };
  } catch (err) {
    handleFirestoreError(err, 'create', COUPONS_COLLECTION);
    throw err;
  }
}

export async function toggleCouponInFirestore(couponId, currentActive) {
  try {
    const docRef = doc(db, COUPONS_COLLECTION, String(couponId));
    await updateDoc(docRef, {
      active: !currentActive,
      status: !currentActive ? 'Active' : 'Expired',
      updatedAt: new Date().toISOString()
    });
    return { success: true };
  } catch (err) {
    handleFirestoreError(err, 'update', `${COUPONS_COLLECTION}/${couponId}`);
    throw err;
  }
}

export async function deleteCouponFromFirestore(couponId) {
  try {
    const docRef = doc(db, COUPONS_COLLECTION, String(couponId));
    await deleteDoc(docRef);
    return { success: true };
  } catch (err) {
    handleFirestoreError(err, 'delete', `${COUPONS_COLLECTION}/${couponId}`);
    throw err;
  }
}

export async function seedInitialCouponsToFirestore() {
  try {
    for (const coup of INITIAL_COUPONS) {
      const docRef = doc(db, COUPONS_COLLECTION, coup.code);
      await setDoc(docRef, {
        ...coup,
        createdAt: new Date().toISOString()
      }, { merge: true });
    }
  } catch (err) {
    handleFirestoreError(err, 'seed', COUPONS_COLLECTION);
  }
}
