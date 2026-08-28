import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useProducts } from '../context/ProductContext';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import {
  subscribeUserWishlist,
  clearWishlistInFirestore
} from '../services/wishlistService';
import ProductCard from '../components/ProductCard';
import { Heart, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import './ProductGridPage.css';

export default function Wishlist() {
  const { products: allProducts } = useProducts();
  const { addItem } = useCart();
  const { user } = useAuth();
  const [wishlistProducts, setWishlistProducts] = useState([]);

  useEffect(() => {
    // If logged in, subscribe to Firestore wishlist
    if (user?.uid) {
      const unsubscribe = subscribeUserWishlist(user.uid, (firestoreWishlist) => {
        if (firestoreWishlist && firestoreWishlist.length > 0) {
          const ids = firestoreWishlist.map((item) => String(item.productId || item.id));
          const saved = allProducts.filter((product) => ids.includes(String(product.id)));
          setWishlistProducts(saved);
          localStorage.setItem('shopsphere_wishlist', JSON.stringify(ids));
        } else {
          loadFromLocal();
        }
      });
      return () => unsubscribe();
    } else {
      loadFromLocal();
    }
  }, [user?.uid, allProducts]);

  const loadFromLocal = () => {
    try {
      const ids = JSON.parse(localStorage.getItem('shopsphere_wishlist') || '[]').map(String);
      const saved = allProducts.filter((product) => ids.includes(String(product.id)));
      setWishlistProducts(saved);
    } catch {
      setWishlistProducts([]);
    }
  };

  const handleMoveAllToCart = () => {
    wishlistProducts.forEach((p) => addItem(p.id, 1, p));
    localStorage.setItem('shopsphere_wishlist', JSON.stringify([]));
    setWishlistProducts([]);
    if (user?.uid) {
      clearWishlistInFirestore(user.uid);
    }
    window.dispatchEvent(new Event('storage'));
  };

  const handleClearWishlist = () => {
    localStorage.setItem('shopsphere_wishlist', JSON.stringify([]));
    setWishlistProducts([]);
    if (user?.uid) {
      clearWishlistInFirestore(user.uid);
    }
    window.dispatchEvent(new Event('storage'));
  };

  return (
    <div className="grid-page" id="wishlist-page">
      <div className="grid-page__header">
        <div>
          <h1 className="grid-page__title">Saved Wishlist</h1>
          <p className="grid-page__sub">
            {wishlistProducts.length} {wishlistProducts.length === 1 ? 'item' : 'items'} saved for later
          </p>
        </div>

        {wishlistProducts.length > 0 && (
          <div className="grid-page__header-actions">
            <button type="button" className="btn-wishlist-action" onClick={handleMoveAllToCart}>
              <ShoppingBag size={15} /> Move All to Cart
            </button>
            <button type="button" className="btn-wishlist-clear" onClick={handleClearWishlist}>
              <Trash2 size={15} /> Clear
            </button>
          </div>
        )}
      </div>

      {wishlistProducts.length === 0 ? (
        <div className="wishlist-empty">
          <div className="wishlist-empty__icon">
            <Heart size={48} />
          </div>
          <h2>Your wishlist is empty</h2>
          <p>Explore our trending catalog and tap the heart icon on any product to save it here.</p>
          <Link to="/" className="btn-explore">
            Explore Products <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <div className="grid-page__grid">
          {wishlistProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
