import { Link } from 'react-router-dom';
import { products } from '../data/products';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import './ProductGridPage.css';

export default function Wishlist() {
  const { addItem } = useCart();
  const ids = JSON.parse(localStorage.getItem('shopsphere_wishlist') || '[]');
  const saved = products.filter((product) => ids.includes(product.id));
  return <div className="grid-page"><h1 className="grid-page__title">Wishlist</h1>{saved.length ? <div className="grid-page__grid">{saved.map((product) => <div key={product.id}><ProductCard product={product} /><button onClick={() => addItem(product.id)}>Move to cart</button></div>)}</div> : <p className="grid-page__empty">Your wishlist is empty. <Link to="/">Browse products</Link></p>}</div>;
}
