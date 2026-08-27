import { Link } from 'react-router-dom';
import './ProductCard.css';

export default function ProductCard({ product }) {
  const discount = product.mrp && product.mrp > product.price
    ? Math.round(100 - (product.price / product.mrp) * 100)
    : null;

  return (
    <Link to={`/product/${product.id}`} className="product-card">
      <div className="product-card__image-wrap">
        <img src={product.imageUrl} alt={product.name} loading="lazy" />
        {discount && <span className="product-card__badge">{discount}% off</span>}
      </div>
      <div className="product-card__body">
        <p className="product-card__brand">{product.brand}</p>
        <h3 className="product-card__name">{product.name}</h3>
        {product.rating && (
          <p className="product-card__rating">
            <span>★ {product.rating}</span>
            <span className="product-card__rating-count">({product.ratingCount})</span>
          </p>
        )}
        <div className="product-card__price-row">
          <span className="product-card__price">₹{Number(product.price).toLocaleString('en-IN')}</span>
          {product.mrp && product.mrp > product.price && (
            <span className="product-card__mrp">₹{Number(product.mrp).toLocaleString('en-IN')}</span>
          )}
        </div>
      </div>
    </Link>
  );
}
