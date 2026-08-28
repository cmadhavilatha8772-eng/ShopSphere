import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { 
  Trash2, 
  ArrowRight, 
  ShoppingBag, 
  Tag, 
  Check, 
  ShieldCheck,
  Plus,
  Minus
} from 'lucide-react';
import './Cart.css';

export default function Cart() {
  const { 
    items, 
    updateItem, 
    removeItem, 
    clearCart, 
    rawSubtotal,
    totalPrice, 
    couponDiscount,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    loading 
  } = useCart();

  const [couponCodeInput, setCouponCodeInput] = useState('');
  const [couponMsg, setCouponMsg] = useState({ text: '', type: '' });
  const navigate = useNavigate();

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    setCouponMsg({ text: '', type: '' });
    const result = applyCoupon(couponCodeInput);
    if (result.success) {
      setCouponMsg({ text: result.message, type: 'success' });
      setCouponCodeInput('');
    } else {
      setCouponMsg({ text: result.message, type: 'error' });
    }
  };

  const handleQuickCoupon = (code) => {
    setCouponCodeInput(code);
    const result = applyCoupon(code);
    if (result.success) {
      setCouponMsg({ text: result.message, type: 'success' });
    } else {
      setCouponMsg({ text: result.message, type: 'error' });
    }
  };

  if (loading) {
    return <div className="cart__status">Loading your shopping cart…</div>;
  }

  if (items.length === 0) {
    return (
      <div className="cart__empty" id="empty-cart-container">
        <div className="cart__empty-icon">
          <ShoppingBag size={54} />
        </div>
        <h1>Your cart is empty</h1>
        <p>Looks like you haven't added anything to your cart yet.</p>
        <Link to="/" className="cart__browse-link" id="cart-start-shopping-btn">
          Explore Products
        </Link>
      </div>
    );
  }

  return (
    <div className="cart-page" id="cart-container">
      <div className="cart__header-row">
        <h1>Shopping Cart <span className="cart__count-tag">({items.length} {items.length === 1 ? 'item' : 'items'})</span></h1>
        <button type="button" className="cart__clear-btn" onClick={clearCart}>
          <Trash2 size={15} /> Clear Cart
        </button>
      </div>

      <div className="cart__layout">
        {/* Items List */}
        <div className="cart__items-list">
          {items.map((item) => (
            <div key={item.id} className="cart__item-row" id={`cart-item-${item.productId}`}>
              <Link to={`/product/${item.productId}`} className="cart__item-thumb">
                <img 
                  src={item.imageUrl} 
                  alt={item.productName} 
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&auto=format&fit=crop&q=60';
                  }}
                />
              </Link>

              <div className="cart__item-details">
                <Link to={`/product/${item.productId}`} className="cart__item-title">
                  {item.productName}
                </Link>
                <div className="cart__item-price-unit">
                  ₹{Number(item.price).toLocaleString('en-IN')}
                </div>

                <div className="cart__item-actions">
                  <div className="cart__qty-box">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => updateItem(item.productId, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                    >
                      <Minus size={13} />
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => updateItem(item.productId, item.quantity + 1)}
                    >
                      <Plus size={13} />
                    </button>
                  </div>

                  <button
                    type="button"
                    className="cart__item-remove"
                    onClick={() => removeItem(item.productId)}
                  >
                    <Trash2 size={14} /> Remove
                  </button>
                </div>
              </div>

              <div className="cart__item-subtotal-col">
                <span className="cart__subtotal-label">Subtotal</span>
                <span className="cart__subtotal-val">₹{Number(item.subtotal).toLocaleString('en-IN')}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary & Coupon Card */}
        <aside className="cart__summary-card">
          <h2>Order Summary</h2>

          {/* Coupon Input */}
          <div className="cart__coupon-box">
            <label htmlFor="coupon-input">
              <Tag size={15} /> Have a Promo Code?
            </label>
            {appliedCoupon ? (
              <div className="applied-coupon-pill">
                <div>
                  <strong>{appliedCoupon.code}</strong> ({appliedCoupon.discountPercentage}% off applied)
                </div>
                <button type="button" onClick={removeCoupon}>Remove</button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="coupon-form">
                <input
                  id="coupon-input"
                  type="text"
                  placeholder="Enter code (e.g. SAVE20)"
                  value={couponCodeInput}
                  onChange={(e) => setCouponCodeInput(e.target.value.toUpperCase())}
                />
                <button type="submit">Apply</button>
              </form>
            )}

            {couponMsg.text && (
              <p className={`coupon-feedback ${couponMsg.type}`}>{couponMsg.text}</p>
            )}

            {!appliedCoupon && (
              <div className="quick-coupons">
                <span>Try:</span>
                <button type="button" onClick={() => handleQuickCoupon('SAVE20')}>SAVE20 (20%)</button>
                <button type="button" onClick={() => handleQuickCoupon('WELCOME10')}>WELCOME10 (10%)</button>
              </div>
            )}
          </div>

          <div className="cart__summary-rows">
            <div className="cart__summary-row">
              <span>Items Total ({items.length})</span>
              <span>₹{Number(rawSubtotal).toLocaleString('en-IN')}</span>
            </div>

            {couponDiscount > 0 && (
              <div className="cart__summary-row discount">
                <span>Coupon Discount ({appliedCoupon?.code})</span>
                <span>− ₹{Number(couponDiscount).toLocaleString('en-IN')}</span>
              </div>
            )}

            <div className="cart__summary-row">
              <span>Delivery Charges</span>
              <span className="free-tag"><Check size={13} /> Free</span>
            </div>

            <div className="cart__summary-row total">
              <span>Total Amount</span>
              <span>₹{Number(totalPrice).toLocaleString('en-IN')}</span>
            </div>
          </div>

          <button
            type="button"
            className="cart__checkout-btn"
            id="proceed-to-checkout-btn"
            onClick={() => navigate('/checkout')}
          >
            Proceed to Checkout <ArrowRight size={18} />
          </button>

          <div className="cart__security-badge">
            <ShieldCheck size={16} />
            <span>Safe & Secure 256-Bit Encrypted Payments</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
