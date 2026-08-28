import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  onSnapshot
} from 'firebase/firestore';
import { db, handleFirestoreError } from '../firebase';

const ORDERS_COLLECTION = 'orders';

/**
 * Place a new order in Firestore: orders/{orderId}
 */
export async function createOrderInFirestore(orderData) {
  try {
    const orderId = orderData.id || `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
    const orderRef = doc(db, ORDERS_COLLECTION, orderId);

    const fullOrder = {
      id: orderId,
      userId: orderData.userId || null,
      customerName: orderData.shippingAddress?.fullName || orderData.customerName || 'Customer',
      customerEmail: orderData.customerEmail || 'customer@shopsphere.com',
      orderDate: orderData.orderDate || new Date().toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      status: orderData.status || 'CONFIRMED',
      statusHistory: orderData.statusHistory || [
        { status: 'CONFIRMED', date: 'Just now', description: 'Order confirmed and registered.' },
        { status: 'PROCESSING', date: 'Expected tomorrow', description: 'Packing at fulfillment hub.' },
        { status: 'SHIPPED', date: 'Expected in 2 days', description: 'Handed over to courier express.' },
        { status: 'DELIVERED', date: 'Expected in 3-4 days', description: 'Delivery to doorstep.' }
      ],
      items: (orderData.items || []).map((item) => ({
        id: item.id || item.productId,
        productId: item.productId || item.id,
        productName: item.productName || item.title || item.name || 'Product',
        imageUrl: item.imageUrl || item.image || '',
        price: Number(item.price) || 0,
        quantity: Number(item.quantity) || 1,
        subtotal: Number(item.subtotal || (item.price * item.quantity)) || 0
      })),
      shippingAddress: orderData.shippingAddress || {},
      paymentMethod: orderData.paymentMethod || 'Online UPI',
      paymentStatus: orderData.paymentStatus || (orderData.paymentMethod === 'COD' ? 'PAY_ON_DELIVERY' : 'PAID_ONLINE'),
      couponCode: orderData.couponCode || null,
      couponDiscount: Number(orderData.couponDiscount) || 0,
      subtotal: Number(orderData.subtotal) || 0,
      totalAmount: Number(orderData.totalAmount || orderData.total) || 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await setDoc(orderRef, fullOrder);
    return { success: true, order: fullOrder };
  } catch (err) {
    handleFirestoreError(err, 'create', ORDERS_COLLECTION);
    throw err;
  }
}

/**
 * Subscribe to all orders for Admin console
 */
export function subscribeAllOrders(onSuccess, onError) {
  try {
    const q = collection(db, ORDERS_COLLECTION);
    return onSnapshot(
      q,
      (snapshot) => {
        const orders = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        // Sort descending by createdAt or orderDate
        orders.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        onSuccess(orders);
      },
      (err) => {
        handleFirestoreError(err, 'subscribe', ORDERS_COLLECTION);
        if (onError) onError(err);
      }
    );
  } catch (err) {
    if (onError) onError(err);
    return () => {};
  }
}

/**
 * Subscribe to orders for a specific user
 */
export function subscribeUserOrders(userId, userEmail, onSuccess, onError) {
  try {
    const colRef = collection(db, ORDERS_COLLECTION);
    return onSnapshot(
      colRef,
      (snapshot) => {
        let userOrders = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        if (userId || userEmail) {
          userOrders = userOrders.filter(
            (o) => (userId && o.userId === userId) || (userEmail && o.customerEmail === userEmail)
          );
        }
        userOrders.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        onSuccess(userOrders);
      },
      (err) => {
        handleFirestoreError(err, 'subscribe', ORDERS_COLLECTION);
        if (onError) onError(err);
      }
    );
  } catch (err) {
    if (onError) onError(err);
    return () => {};
  }
}

/**
 * Update order status (CONFIRMED, PROCESSING, SHIPPED, DELIVERED, CANCELLED)
 */
export async function updateOrderStatusInFirestore(orderId, newStatus) {
  try {
    const orderRef = doc(db, ORDERS_COLLECTION, String(orderId));
    await updateDoc(orderRef, {
      status: newStatus,
      updatedAt: new Date().toISOString()
    });
    return { success: true };
  } catch (err) {
    handleFirestoreError(err, 'update', `${ORDERS_COLLECTION}/${orderId}`);
    throw err;
  }
}
