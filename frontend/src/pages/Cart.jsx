import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import './Cart.css';

export default function Cart() {
  const { items, updateItem, removeItem, totalPrice, loading } = useCart();

  if (loading) return <p className="cart__status">Loading your cart…</p>;

  if (items.length === 0) {
    return (
      <div className="cart__empty">
        <h1>Your cart is empty</h1>
        <p>Looks like you haven't added anything yet.</p>
        <Link to="/" className="cart__browse-link">Start shopping</Link>
      </div>
    );
  }

  return (
    <div className="cart">
      <h1>Your cart</h1>
      <div className="cart__layout">
        <div className="cart__items">
          {items.map((item) => (
            <div key={item.id} className="cart__item">
              <img src={item.imageUrl} alt={item.productName} />
              <div className="cart__item-info">
                <p className="cart__item-name">{item.productName}</p>
                <p className="cart__item-price">₹{Number(item.price).toLocaleString('en-IN')}</p>
                <div className="cart__item-controls">
                  <label>
                    Qty:
                    <select
                      value={item.quantity}
                      onChange={(e) => updateItem(item.productId, Number(e.target.value))}
                    >
                      {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </select>
                  </label>
                  <button onClick={() => removeItem(item.productId)}>Remove</button>
                </div>
              </div>
              <div className="cart__item-subtotal">₹{Number(item.subtotal).toLocaleString('en-IN')}</div>
            </div>
          ))}
        </div>

        <aside className="cart__summary">
          <h2>Order summary</h2>
          <div className="cart__summary-row">
            <span>Items total</span>
            <span>₹{Number(totalPrice).toLocaleString('en-IN')}</span>
          </div>
          <div className="cart__summary-row">
            <span>Delivery</span>
            <span>Free</span>
          </div>
          <div className="cart__summary-row cart__summary-row--total">
            <span>Total</span>
            <span>₹{Number(totalPrice).toLocaleString('en-IN')}</span>
          </div>
          <button className="cart__checkout">Proceed to checkout</button>
          <p className="cart__demo-note">Demo project — checkout is not wired to a payment provider.</p>
        </aside>
      </div>
    </div>
  );
}
