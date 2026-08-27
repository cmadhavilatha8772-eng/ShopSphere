import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useCart } from '../context/CartContext';
import './ProductCard.css';

export default function ProductCard({ product }) {
  const [saved, setSaved] = useState(() => JSON.parse(localStorage.getItem('shopsphere_wishlist') || '[]').includes(product.id));
  const { addItem } = useCart();
  const toggleWishlist = (event) => {
    event.preventDefault();
    const wishlist = JSON.parse(localStorage.getItem('shopsphere_wishlist') || '[]');
    const next = wishlist.includes(product.id) ? wishlist.filter((id) => id !== product.id) : [...wishlist, product.id];
    localStorage.setItem('shopsphere_wishlist', JSON.stringify(next)); setSaved(!saved);
  };

  return (
    <Link to={`/product/${product.id}`} className="product-card">
      <div className="product-card__image-wrap">
        <img src={product.image} alt={product.title} loading="lazy" />
        <span className="product-card__badge">{product.discount}% off</span>
      </div>
      <div className="product-card__body">
        <p className="product-card__brand">{product.brand}</p>
        <h3 className="product-card__name">{product.title}</h3>
        {product.rating && (
          <p className="product-card__rating">
            <span>★ {product.rating}</span>
            <span className="product-card__rating-count">({product.reviewCount})</span>
          </p>
        )}
        <div className="product-card__price-row">
          <span className="product-card__price">₹{Number(product.price).toLocaleString('en-IN')}</span>
          <span className="product-card__mrp">₹{Number(product.originalPrice).toLocaleString('en-IN')}</span>
        </div>
        <div className="product-card__actions">
          <button type="button" onClick={(event) => { event.preventDefault(); addItem(product.id); }}>Add to cart</button>
          <button type="button" aria-label="Toggle wishlist" onClick={toggleWishlist}>{saved ? '♥' : '♡'}</button>
        </div>
      </div>
    </Link>
  );
}
