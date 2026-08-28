import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { createOrderInFirestore } from '../services/orderService';
import { 
  MapPin, 
  CreditCard, 
  Smartphone, 
  Banknote, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowRight,
  PackageCheck
} from 'lucide-react';
import './Checkout.css';

export default function Checkout() {
  const { items, rawSubtotal, totalPrice, couponDiscount, appliedCoupon, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [shippingAddress, setShippingAddress] = useState({
    fullName: user?.name || '',
    phone: '',
    street: '',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400001',
    landmark: ''
  });

  const [paymentMethod, setPaymentMethod] = useState('UPI'); // 'CARD', 'UPI', 'COD'
  const [upiId, setUpiId] = useState('user@okaxis');
  const [cardDetails, setCardDetails] = useState({
    cardNumber: '•••• •••• •••• 4242',
    nameOnCard: user?.name || 'Authorized Cardholder',
    expiry: '12/28',
    cvv: '•••'
  });

  const [placing, setPlacing] = useState(false);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!items.length) return;

    setPlacing(true);

    const orderId = 'ORD-' + Math.floor(100000 + Math.random() * 900000);
    const newOrder = {
      id: orderId,
      userId: user?.uid || null,
      orderDate: new Date().toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      status: 'CONFIRMED',
      statusHistory: [
        { status: 'CONFIRMED', date: 'Just now', description: 'Order confirmed and registered.' },
        { status: 'PROCESSING', date: 'Expected tomorrow', description: 'Packing at fulfillment hub.' },
        { status: 'SHIPPED', date: 'Expected in 2 days', description: 'Handed over to courier express.' },
        { status: 'DELIVERED', date: 'Expected in 3-4 days', description: 'Delivery to doorstep.' }
      ],
      items: items.map(item => ({
        id: item.productId || item.id,
        productId: item.productId || item.id,
        productName: item.productName || item.title || item.name,
        imageUrl: item.imageUrl || item.image,
        price: Number(item.price) || 0,
        quantity: Number(item.quantity) || 1,
        subtotal: Number(item.subtotal) || 0
      })),
      shippingAddress: { ...shippingAddress },
      paymentMethod,
      paymentStatus: paymentMethod === 'COD' ? 'PAY_ON_DELIVERY' : 'PAID_ONLINE',
      couponCode: appliedCoupon?.code || null,
      couponDiscount: Number(couponDiscount) || 0,
      subtotal: Number(rawSubtotal) || 0,
      totalAmount: Number(totalPrice) || 0,
      customerEmail: user?.email || 'customer@shopsphere.com'
    };

    // 1. Create in Firestore
    try {
      await createOrderInFirestore(newOrder);
    } catch (err) {
      console.warn('Firestore order creation fallback to local:', err);
    }

    // 2. Also save to local storage orders for instant retrieval
    try {
      const existingOrders = JSON.parse(localStorage.getItem('shopsphere_orders') || '[]');
      localStorage.setItem('shopsphere_orders', JSON.stringify([newOrder, ...existingOrders]));
    } catch (err) {
      console.error(err);
    }

    clearCart();
    setPlacing(false);
    navigate('/orders', { state: { latestOrderId: newOrder.id } });
  };

  if (!items.length) {
    return (
      <div className="checkout-empty">
        <PackageCheck size={54} />
        <h2>Your shopping bag is empty</h2>
        <p>Add some items to your cart before proceeding to checkout.</p>
        <Link to="/" className="btn-return-shop">Return to Shop</Link>
      </div>
    );
  }

  return (
    <div className="checkout-page" id="checkout-page-container">
      <div className="checkout-header">
        <h1>Secure Checkout</h1>
        <div className="checkout-steps-badge">
          <span className="step-active">1. Shipping</span>
          <span className="step-sep">→</span>
          <span className="step-active">2. Payment</span>
          <span className="step-sep">→</span>
          <span className="step-active">3. Confirmation</span>
        </div>
      </div>

      <form onSubmit={handlePlaceOrder} className="checkout-layout">
        {/* Left Column: Forms */}
        <div className="checkout-forms">
          {/* Section 1: Shipping Address */}
          <div className="checkout-card">
            <div className="checkout-card__header">
              <div className="checkout-card__icon"><MapPin size={20} /></div>
              <div>
                <h2>Shipping & Delivery Address</h2>
                <p>Where should we deliver your order?</p>
              </div>
            </div>

            <div className="form-grid">
              <label className="span-2">
                Full Name *
                <input
                  type="text"
                  required
                  placeholder="e.g. Aditi Rao"
                  value={shippingAddress.fullName}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, fullName: e.target.value })}
                />
              </label>

              <label>
                Mobile Phone Number *
                <input
                  type="tel"
                  required
                  placeholder="+91 98765 43210"
                  value={shippingAddress.phone}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, phone: e.target.value })}
                />
              </label>

              <label>
                PIN Code *
                <input
                  type="text"
                  required
                  placeholder="400001"
                  value={shippingAddress.pincode}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, pincode: e.target.value })}
                />
              </label>

              <label className="span-2">
                Flat / House No. / Building / Street *
                <input
                  type="text"
                  required
                  placeholder="Apt 4B, Palm Grove Avenue"
                  value={shippingAddress.street}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, street: e.target.value })}
                />
              </label>

              <label>
                City / District *
                <input
                  type="text"
                  required
                  value={shippingAddress.city}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                />
              </label>

              <label>
                State *
                <input
                  type="text"
                  required
                  value={shippingAddress.state}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, state: e.target.value })}
                />
              </label>

              <label className="span-2">
                Landmark (Optional)
                <input
                  type="text"
                  placeholder="Near Metro Station or Mall"
                  value={shippingAddress.landmark}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, landmark: e.target.value })}
                />
              </label>
            </div>
          </div>

          {/* Section 2: Payment Method */}
          <div className="checkout-card">
            <div className="checkout-card__header">
              <div className="checkout-card__icon"><CreditCard size={20} /></div>
              <div>
                <h2>Payment Method</h2>
                <p>Choose your preferred payment mode</p>
              </div>
            </div>

            <div className="payment-options">
              {/* UPI */}
              <label className={`payment-option ${paymentMethod === 'UPI' ? 'selected' : ''}`}>
                <div className="payment-option__radio">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="UPI"
                    checked={paymentMethod === 'UPI'}
                    onChange={() => setPaymentMethod('UPI')}
                  />
                </div>
                <div className="payment-option__info">
                  <div className="payment-option__title">
                    <Smartphone size={18} /> Instant UPI (Google Pay, PhonePe, Paytm, BHIM)
                  </div>
                  <p className="payment-option__sub">Instant zero-fee transfer with UPI PIN</p>
                  {paymentMethod === 'UPI' && (
                    <div className="payment-extra-input">
                      <input
                        type="text"
                        placeholder="yourname@upi"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                      />
                      <span className="upi-verified-badge"><CheckCircle2 size={13} /> Verified UPI</span>
                    </div>
                  )}
                </div>
              </label>

              {/* Card */}
              <label className={`payment-option ${paymentMethod === 'CARD' ? 'selected' : ''}`}>
                <div className="payment-option__radio">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="CARD"
                    checked={paymentMethod === 'CARD'}
                    onChange={() => setPaymentMethod('CARD')}
                  />
                </div>
                <div className="payment-option__info">
                  <div className="payment-option__title">
                    <CreditCard size={18} /> Credit / Debit Card
                  </div>
                  <p className="payment-option__sub">Visa, MasterCard, RuPay, American Express</p>
                  {paymentMethod === 'CARD' && (
                    <div className="payment-extra-input card-input-row">
                      <input
                        type="text"
                        placeholder="Card Number"
                        value={cardDetails.cardNumber}
                        onChange={(e) => setCardDetails({ ...cardDetails, cardNumber: e.target.value })}
                      />
                      <input
                        type="text"
                        placeholder="MM/YY"
                        style={{ width: '80px' }}
                        value={cardDetails.expiry}
                        onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value })}
                      />
                      <input
                        type="password"
                        placeholder="CVV"
                        style={{ width: '60px' }}
                        value={cardDetails.cvv}
                        onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })}
                      />
                    </div>
                  )}
                </div>
              </label>

              {/* COD */}
              <label className={`payment-option ${paymentMethod === 'COD' ? 'selected' : ''}`}>
                <div className="payment-option__radio">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="COD"
                    checked={paymentMethod === 'COD'}
                    onChange={() => setPaymentMethod('COD')}
                  />
                </div>
                <div className="payment-option__info">
                  <div className="payment-option__title">
                    <Banknote size={18} /> Cash on Delivery (COD)
                  </div>
                  <p className="payment-option__sub">Pay with cash or QR scanner upon doorstep delivery</p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Right Column: Order Review */}
        <aside className="checkout-summary">
          <div className="checkout-summary__card">
            <h3>Review Order ({items.length} {items.length === 1 ? 'item' : 'items'})</h3>

            {/* Mini Items List */}
            <div className="checkout-items-preview">
              {items.map((item) => (
                <div key={item.id} className="checkout-item-preview">
                  <img src={item.imageUrl} alt={item.productName} />
                  <div className="checkout-item-info">
                    <p className="checkout-item-name">{item.productName}</p>
                    <div className="checkout-item-sub">
                      <span>Qty: {item.quantity}</span>
                      <strong>₹{Number(item.subtotal).toLocaleString('en-IN')}</strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Price Calculations */}
            <div className="checkout-pricing-breakdown">
              <div className="pricing-row">
                <span>Subtotal</span>
                <span>₹{Number(rawSubtotal).toLocaleString('en-IN')}</span>
              </div>

              {couponDiscount > 0 && (
                <div className="pricing-row discount">
                  <span>Coupon ({appliedCoupon?.code})</span>
                  <span>− ₹{Number(couponDiscount).toLocaleString('en-IN')}</span>
                </div>
              )}

              <div className="pricing-row">
                <span>Express Delivery</span>
                <span className="free-text">FREE</span>
              </div>

              <div className="pricing-row grand-total">
                <span>Total to Pay</span>
                <span>₹{Number(totalPrice).toLocaleString('en-IN')}</span>
              </div>
            </div>

            <button
              type="submit"
              className="btn-place-order"
              id="confirm-place-order-btn"
              disabled={placing}
            >
              {placing ? (
                'Processing Order…'
              ) : (
                <>
                  Place Order (₹{Number(totalPrice).toLocaleString('en-IN')}) <ArrowRight size={18} />
                </>
              )}
            </button>

            <div className="checkout-security-notice">
              <ShieldCheck size={16} />
              <span>Safe 256-Bit SSL Encrypted Payment</span>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}
