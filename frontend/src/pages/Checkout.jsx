import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import './ProductGridPage.css';

export default function Checkout() {
  const { items, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();
  const placeOrder = () => { if (!items.length) return; localStorage.setItem('shopsphere_orders', JSON.stringify([{ id: Date.now(), items, total: totalPrice }, ...JSON.parse(localStorage.getItem('shopsphere_orders') || '[]')])); clearCart(); navigate('/orders'); };
  return <div className="grid-page"><h1 className="grid-page__title">Checkout</h1>{items.length ? <><p>Order total: <strong>₹{totalPrice.toLocaleString('en-IN')}</strong></p><button onClick={placeOrder}>Place demo order</button><p>This frontend demo does not process payments.</p></> : <p className="grid-page__empty">Your cart is empty. <Link to="/">Continue shopping</Link></p>}</div>;
}
