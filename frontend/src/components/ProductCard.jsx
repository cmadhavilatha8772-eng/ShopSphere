import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { saveWishlistItemToFirestore, removeWishlistItemFromFirestore } from '../services/wishlistService';
import { ShoppingBag, Heart, Star, Check } from 'lucide-react';
import './ProductCard.css';

export default function ProductCard({ product }) {
  const [saved, setSaved] = useState(false);
  const [added, setAdded] = useState(false);
  const { addItem } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    try {
      const wishlist = JSON.parse(localStorage.getItem('shopsphere_wishlist') || '[]').map(String);
      setSaved(wishlist.includes(String(product.id)));
    } catch {
      setSaved(false);
    }
  }, [product.id]);

  const toggleWishlist = (event) => {
    event.preventDefault();
    event.stopPropagation();
    try {
      const wishlist = JSON.parse(localStorage.getItem('shopsphere_wishlist') || '[]').map(String);
      const isCurrentlySaved = wishlist.includes(String(product.id));
      const next = isCurrentlySaved
        ? wishlist.filter((id) => id !== String(product.id))
        : [...wishlist, String(product.id)];

      localStorage.setItem('shopsphere_wishlist', JSON.stringify(next));
      setSaved(!isCurrentlySaved);

      if (user?.uid) {
        if (!isCurrentlySaved) {
          saveWishlistItemToFirestore(user.uid, product);
        } else {
          removeWishlistItemFromFirestore(user.uid, product.id);
        }
      }

      window.dispatchEvent(new Event('storage'));
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddToCart = (event) => {
    event.preventDefault();
    event.stopPropagation();
    addItem(product.id, 1, product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const discountVal =
    product.discount ||
    (product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0);

  return (
    <div className="product-card" id={`product-card-${product.id}`}>
      <Link to={`/product/${product.id}`} className="product-card__link">
        <div className="product-card__image-wrap">
          <img
            src={product.image || product.imageUrl}
            alt={product.title || product.name}
            loading="lazy"
            onError={(e) => {
              e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60';
            }}
          />
          {discountVal > 0 && (
            <span className="product-card__badge">{discountVal}% OFF</span>
          )}
          <button
            type="button"
            className={`product-card__wishlist-btn ${saved ? 'saved' : ''}`}
            aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
            onClick={toggleWishlist}
          >
            <Heart size={16} fill={saved ? '#e53e3e' : 'none'} color={saved ? '#e53e3e' : '#4a5568'} />
          </button>
        </div>

        <div className="product-card__body">
          <div className="product-card__top">
            <span className="product-card__brand">{product.brand || product.category}</span>
            {product.rating && (
              <span className="product-card__rating">
                <Star size={13} fill="#F2A93B" color="#F2A93B" />
                <span>{Number(product.rating).toFixed(1)}</span>
              </span>
            )}
          </div>

          <h3 className="product-card__name">{product.title || product.name}</h3>

          <div className="product-card__price-row">
            <span className="product-card__price">₹{Number(product.price).toLocaleString('en-IN')}</span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="product-card__mrp">₹{Number(product.originalPrice).toLocaleString('en-IN')}</span>
            )}
          </div>
        </div>
      </Link>

      <div className="product-card__footer">
        <button
          type="button"
          className={`product-card__add-btn ${added ? 'added' : ''}`}
          onClick={handleAddToCart}
          disabled={product.stock === 0}
        >
          {product.stock === 0 ? (
            'Out of Stock'
          ) : added ? (
            <>
              <Check size={16} /> Added!
            </>
          ) : (
            <>
              <ShoppingBag size={15} /> Add to Cart
            </>
          )}
        </button>
      </div>
    </div>
  );
}
