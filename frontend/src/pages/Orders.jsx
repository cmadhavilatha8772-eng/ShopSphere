import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { subscribeUserOrders, updateOrderStatusInFirestore } from '../services/orderService';
import { 
  Package, 
  Truck, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  RotateCcw, 
  ShoppingBag, 
  Search, 
  Receipt
} from 'lucide-react';
import './Orders.css';

export default function Orders() {
  const location = useLocation();
  const { addItem } = useCart();
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [cancelModalOrder, setCancelModalOrder] = useState(null);

  useEffect(() => {
    // 1. Subscribe to Firestore orders for this user
    const unsubscribe = subscribeUserOrders(
      user?.uid,
      user?.email,
      (firestoreOrders) => {
        if (firestoreOrders && firestoreOrders.length > 0) {
          setOrders(firestoreOrders);
          localStorage.setItem('shopsphere_orders', JSON.stringify(firestoreOrders));
        } else {
          loadFromLocal();
        }
      },
      (err) => {
        console.warn('Firestore orders error, using local orders:', err);
        loadFromLocal();
      }
    );

    return () => unsubscribe();
  }, [user?.uid, user?.email]);

  const loadFromLocal = () => {
    try {
      const stored = JSON.parse(localStorage.getItem('shopsphere_orders') || '[]');
      if (!stored.length) {
        const seedOrder = {
          id: 'ORD-849201',
          orderDate: 'Aug 24, 2026, 04:30 PM',
          status: 'SHIPPED',
          statusHistory: [
            { status: 'CONFIRMED', date: 'Aug 24, 04:30 PM', description: 'Order confirmed and registered.' },
            { status: 'PROCESSING', date: 'Aug 25, 10:15 AM', description: 'Packed at Bengaluru Fulfillment Hub.' },
            { status: 'SHIPPED', date: 'Aug 26, 02:45 PM', description: 'In transit with Express Delivery (AWB: EXP829104).' },
            { status: 'DELIVERED', date: 'Expected tomorrow', description: 'Out for delivery.' }
          ],
          items: [
            {
              id: 1,
              productId: 1,
              productName: 'Sony WH-1000XM5 Wireless Headphones',
              imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60',
              price: 29990,
              quantity: 1,
              subtotal: 29990
            }
          ],
          shippingAddress: {
            fullName: 'Madhavi Latha',
            phone: '+91 98765 43210',
            street: '12th Cross, Indiranagar',
            city: 'Bengaluru',
            state: 'Karnataka',
            pincode: '560038'
          },
          paymentMethod: 'UPI',
          paymentStatus: 'PAID_ONLINE',
          couponCode: 'SAVE20',
          couponDiscount: 5998,
          subtotal: 29990,
          totalAmount: 23992
        };
        localStorage.setItem('shopsphere_orders', JSON.stringify([seedOrder]));
        setOrders([seedOrder]);
      } else {
        setOrders(stored);
      }
    } catch {
      setOrders([]);
    }
  };

  const handleCancelOrder = async (orderId) => {
    try {
      await updateOrderStatusInFirestore(orderId, 'CANCELLED');
    } catch (e) {
      console.warn('Fallback cancel to local:', e);
    }
    const updated = orders.map((o) => (o.id === orderId ? { ...o, status: 'CANCELLED' } : o));
    setOrders(updated);
    localStorage.setItem('shopsphere_orders', JSON.stringify(updated));
    setCancelModalOrder(null);
  };

  const filteredOrders = orders.filter((order) => {
    const matchesFilter = filter === 'ALL' || order.status === filter;
    const matchesSearch =
      !searchQuery.trim() ||
      order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.items?.some((i) => (i.productName || '').toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'DELIVERED':
        return 'status-delivered';
      case 'SHIPPED':
        return 'status-shipped';
      case 'PROCESSING':
        return 'status-processing';
      case 'CANCELLED':
        return 'status-cancelled';
      default:
        return 'status-confirmed';
    }
  };

  return (
    <div className="orders-page" id="orders-page-container">
      <div className="orders-header">
        <div>
          <h1>My Orders & Tracking</h1>
          <p>Track shipments, review past purchases, or download invoices</p>
        </div>
        <Link to="/" className="btn-continue-shopping">
          <ShoppingBag size={16} /> Continue Shopping
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="orders-controls">
        <div className="orders-tabs">
          {['ALL', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map((tab) => (
            <button
              key={tab}
              type="button"
              className={`orders-tab-btn ${filter === tab ? 'active' : ''}`}
              onClick={() => setFilter(tab)}
            >
              {tab.charAt(0) + tab.slice(1).toLowerCase()}
            </button>
          ))}
        </div>

        <div className="orders-search">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search by Order ID or item..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="orders-empty">
          <Package size={52} />
          <h2>No orders found</h2>
          <p>You have no orders matching the selected filter.</p>
          <Link to="/" className="btn-browse-items">Browse Catalog</Link>
        </div>
      ) : (
        <div className="orders-list">
          {filteredOrders.map((order) => (
            <div key={order.id} className="order-card" id={`order-${order.id}`}>
              {/* Top Banner */}
              <div className="order-card__header">
                <div className="order-card__meta">
                  <div>
                    <span className="meta-label">Order Placed</span>
                    <strong>{order.orderDate}</strong>
                  </div>
                  <div>
                    <span className="meta-label">Total Amount</span>
                    <strong>₹{Number(order.totalAmount || order.total || 0).toLocaleString('en-IN')}</strong>
                  </div>
                  <div>
                    <span className="meta-label">Payment</span>
                    <span className="payment-tag">{order.paymentMethod || 'Online'}</span>
                  </div>
                </div>

                <div className="order-card__id-col">
                  <span className="order-id-label">Order ID</span>
                  <span className="order-id-val">#{order.id}</span>
                </div>
              </div>

              {/* Status Tracker */}
              <div className="order-tracker">
                <div className="tracker-status-row">
                  <span className={`status-badge ${getStatusColor(order.status)}`}>
                    {order.status === 'DELIVERED' && <CheckCircle2 size={14} />}
                    {order.status === 'SHIPPED' && <Truck size={14} />}
                    {order.status === 'PROCESSING' && <Clock size={14} />}
                    {order.status === 'CONFIRMED' && <Receipt size={14} />}
                    {order.status}
                  </span>
                  <span className="delivery-est">
                    {order.status === 'DELIVERED'
                      ? 'Package was delivered to your address'
                      : order.status === 'CANCELLED'
                      ? 'Order was cancelled'
                      : 'Estimated Delivery: 2–3 Days'}
                  </span>
                </div>

                {order.status !== 'CANCELLED' && (
                  <div className="tracker-steps">
                    {['CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'].map((step, idx) => {
                      const stepOrder = ['CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'];
                      const currentIdx = stepOrder.indexOf(order.status);
                      const isComplete = currentIdx >= idx;
                      const isCurrent = currentIdx === idx;

                      return (
                        <div
                          key={step}
                          className={`tracker-step ${isComplete ? 'complete' : ''} ${isCurrent ? 'current' : ''}`}
                        >
                          <div className="step-circle">{idx + 1}</div>
                          <span className="step-label">{step.charAt(0) + step.slice(1).toLowerCase()}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Items List */}
              <div className="order-card__items">
                {order.items?.map((item, idx) => (
                  <div key={idx} className="order-item-row">
                    <img 
                      src={item.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&auto=format&fit=crop&q=60'} 
                      alt={item.productName} 
                    />
                    <div className="order-item-info">
                      <Link to={`/product/${item.id || item.productId}`} className="order-item-name">
                        {item.productName}
                      </Link>
                      <p className="order-item-qty">Quantity: {item.quantity} × ₹{Number(item.price).toLocaleString('en-IN')}</p>
                    </div>

                    <div className="order-item-actions">
                      <button
                        type="button"
                        className="btn-buy-again"
                        onClick={() => addItem(item.id || item.productId, 1)}
                      >
                        <RotateCcw size={13} /> Buy Again
                      </button>
                      <Link to={`/product/${item.id || item.productId}#reviews`} className="btn-write-review">
                        Write Review
                      </Link>
                    </div>
                  </div>
                ))}
              </div>

              {/* Delivery Address & Actions Footer */}
              <div className="order-card__footer">
                {order.shippingAddress && (
                  <div className="order-shipping-summary">
                    <MapPin size={15} />
                    <span>
                      Delivering to: <strong>{order.shippingAddress.fullName}</strong>, {order.shippingAddress.street}, {order.shippingAddress.city} - {order.shippingAddress.pincode}
                    </span>
                  </div>
                )}

                {order.status !== 'DELIVERED' && order.status !== 'CANCELLED' && (
                  <button
                    type="button"
                    className="btn-cancel-order"
                    onClick={() => setCancelModalOrder(order)}
                  >
                    Cancel Order
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {cancelModalOrder && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <h3>Cancel Order #{cancelModalOrder.id}?</h3>
            <p>Are you sure you want to cancel this order? Any refund will be credited back within 2-3 business days.</p>
            <div className="modal-actions">
              <button type="button" className="btn-secondary" onClick={() => setCancelModalOrder(null)}>
                Keep Order
              </button>
              <button
                type="button"
                className="btn-danger"
                onClick={() => handleCancelOrder(cancelModalOrder.id)}
              >
                Yes, Cancel Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
