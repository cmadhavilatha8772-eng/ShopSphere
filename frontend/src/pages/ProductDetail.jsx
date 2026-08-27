import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchProductById } from '../api/productApi';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import './ProductDetail.css';

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState('');
  const { isAuthenticated } = useAuth();
  const { addItem } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    fetchProductById(id)
      .then(setProduct)
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setAdding(true);
    setMessage('');
    try {
      await addItem(product.id, 1);
      setMessage('Added to cart!');
    } finally {
      setAdding(false);
    }
  };

  if (loading) return <p className="product-detail__status">Loading…</p>;
  if (!product) return <p className="product-detail__status">Product not found.</p>;

  const discount = product.mrp && product.mrp > product.price
    ? Math.round(100 - (product.price / product.mrp) * 100)
    : null;

  return (
    <div className="product-detail">
      <div className="product-detail__image">
        <img src={product.imageUrl} alt={product.name} />
      </div>
      <div className="product-detail__info">
        <p className="product-detail__brand">{product.brand}</p>
        <h1>{product.name}</h1>
        {product.rating && (
          <p className="product-detail__rating">★ {product.rating} · {product.ratingCount} ratings</p>
        )}
        <div className="product-detail__price-row">
          <span className="product-detail__price">₹{Number(product.price).toLocaleString('en-IN')}</span>
          {discount && (
            <>
              <span className="product-detail__mrp">₹{Number(product.mrp).toLocaleString('en-IN')}</span>
              <span className="product-detail__discount">{discount}% off</span>
            </>
          )}
        </div>
        <p className="product-detail__description">{product.description}</p>
        <p className="product-detail__stock">
          {product.stock > 0 ? `In stock (${product.stock} available)` : 'Out of stock'}
        </p>
        <button
          className="product-detail__cta"
          onClick={handleAddToCart}
          disabled={adding || product.stock === 0}
        >
          {adding ? 'Adding…' : 'Add to cart'}
        </button>
        {message && <p className="product-detail__message">{message}</p>}
      </div>
    </div>
  );
}
