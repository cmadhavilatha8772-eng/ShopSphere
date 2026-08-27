import { Link } from 'react-router-dom';
import './ProductGridPage.css';

export default function Orders() {
  const orders = JSON.parse(localStorage.getItem('shopsphere_orders') || '[]');
  return <div className="grid-page"><h1 className="grid-page__title">Your orders</h1>{orders.length ? orders.map((order) => <article key={order.id}><h2>Order #{order.id}</h2><p>{order.items.length} item(s) · ₹{order.total.toLocaleString('en-IN')}</p></article>) : <p className="grid-page__empty">No orders yet. <Link to="/">Start shopping</Link></p>}</div>;
}
