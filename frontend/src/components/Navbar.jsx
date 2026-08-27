import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import './Navbar.css';

export default function Navbar() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const { totalItems } = useCart();

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(query.trim() ? `/search?q=${encodeURIComponent(query.trim())}` : '/');
  };

  return (
    <header className="navbar">
      <div className="navbar__inner">
        <Link to="/" className="navbar__logo">
          Shop<span>Sphere</span>
        </Link>

        <form className="navbar__search" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Search for products, brands and more"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search products"
          />
          <button type="submit" aria-label="Search">🔍</button>
        </form>

        <nav className="navbar__actions">
          {isAuthenticated ? (
            <div className="navbar__account">
              <span className="navbar__greeting">Hello, {user.fullName.split(' ')[0]}</span>
              <button className="navbar__link-btn" onClick={logout}>Sign out</button>
            </div>
          ) : (
            <Link to="/login" className="navbar__account">
              <span className="navbar__greeting">Sign in</span>
            </Link>
          )}

          <Link to="/cart" className="navbar__cart">
            🛒 Cart
            {totalItems > 0 && <span className="navbar__cart-badge">{totalItems}</span>}
          </Link>
          <Link to="/wishlist" className="navbar__cart">♡ Wishlist</Link>
        </nav>
      </div>
    </header>
  );
}
