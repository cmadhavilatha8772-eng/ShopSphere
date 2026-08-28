import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { 
  Search, 
  ShoppingCart, 
  Heart, 
  User, 
  LogOut, 
  Package, 
  LayoutDashboard, 
  ChevronDown,
  ShieldCheck
} from 'lucide-react';
import './Navbar.css';

export default function Navbar() {
  const [query, setQuery] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { totalItems } = useCart();

  // Wishlist count
  const [wishlistCount, setWishlistCount] = useState(0);

  useEffect(() => {
    const updateWishlist = () => {
      try {
        const ids = JSON.parse(localStorage.getItem('shopsphere_wishlist') || '[]');
        setWishlistCount(ids.length);
      } catch {
        setWishlistCount(0);
      }
    };
    updateWishlist();
    window.addEventListener('storage', updateWishlist);
    return () => window.removeEventListener('storage', updateWishlist);
  }, [location]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const handleLogout = async () => {
    setUserMenuOpen(false);
    await logout();
    navigate('/login');
  };

  const displayName = user?.name || user?.displayName || (user?.email ? user.email.split('@')[0] : 'Account');

  return (
    <header className="navbar" id="app-header">
      <div className="navbar__inner">
        {/* Brand Logo */}
        <Link to="/" className="navbar__logo" id="header-logo">
          Shop<span className="navbar__logo-accent">Sphere</span>
        </Link>

        {/* Global Search Bar */}
        <form className="navbar__search" onSubmit={handleSearch} id="header-search-form">
          <input
            id="header-search-input"
            type="text"
            placeholder="Search electronics, fashion, smartphones, home..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search products"
          />
          <button type="submit" aria-label="Search button" id="header-search-btn">
            <Search size={18} />
          </button>
        </form>

        {/* Navigation & Action Links */}
        <nav className="navbar__actions">
          {/* Wishlist Link */}
          <Link to="/wishlist" className="navbar__icon-link" id="nav-wishlist-btn" title="Saved Wishlist">
            <div className="navbar__icon-wrap">
              <Heart size={20} />
              {wishlistCount > 0 && <span className="navbar__badge">{wishlistCount}</span>}
            </div>
            <span className="navbar__link-label">Wishlist</span>
          </Link>

          {/* Cart Link */}
          <Link to="/cart" className="navbar__icon-link" id="nav-cart-btn" title="Shopping Cart">
            <div className="navbar__icon-wrap">
              <ShoppingCart size={20} />
              {totalItems > 0 && <span className="navbar__badge navbar__badge--gold">{totalItems}</span>}
            </div>
            <span className="navbar__link-label">Cart</span>
          </Link>

          {/* User Account / Auth Dropdown */}
          <div className="navbar__user-menu-wrapper" ref={dropdownRef}>
            {isAuthenticated ? (
              <>
                <button
                  type="button"
                  className="navbar__user-btn"
                  id="user-menu-toggle-btn"
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  aria-expanded={userMenuOpen}
                >
                  <div className="navbar__user-avatar">
                    <User size={16} />
                  </div>
                  <div className="navbar__user-meta">
                    <span className="navbar__greeting-small">Hello,</span>
                    <span className="navbar__user-name">{displayName}</span>
                  </div>
                  <ChevronDown size={14} className={`navbar__chevron ${userMenuOpen ? 'open' : ''}`} />
                </button>

                {userMenuOpen && (
                  <div className="navbar__dropdown" id="user-dropdown-menu">
                    <div className="navbar__dropdown-header">
                      <p className="navbar__dropdown-name">{displayName}</p>
                      <p className="navbar__dropdown-email">{user?.email}</p>
                      {isAdmin && (
                        <span className="navbar__admin-badge">
                          <ShieldCheck size={12} /> Admin Access
                        </span>
                      )}
                    </div>
                    <div className="navbar__dropdown-divider" />
                    
                    {isAdmin && (
                      <Link
                        to="/admin"
                        className="navbar__dropdown-item navbar__dropdown-item--admin"
                        onClick={() => setUserMenuOpen(false)}
                        id="dropdown-admin-link"
                      >
                        <LayoutDashboard size={16} />
                        <span>Admin Dashboard</span>
                      </Link>
                    )}

                    <Link
                      to="/orders"
                      className="navbar__dropdown-item"
                      onClick={() => setUserMenuOpen(false)}
                      id="dropdown-orders-link"
                    >
                      <Package size={16} />
                      <span>My Orders</span>
                    </Link>

                    <Link
                      to="/wishlist"
                      className="navbar__dropdown-item"
                      onClick={() => setUserMenuOpen(false)}
                      id="dropdown-wishlist-link"
                    >
                      <Heart size={16} />
                      <span>Saved Wishlist</span>
                    </Link>

                    <div className="navbar__dropdown-divider" />

                    <button
                      type="button"
                      className="navbar__dropdown-item navbar__dropdown-item--logout"
                      onClick={handleLogout}
                      id="dropdown-logout-btn"
                    >
                      <LogOut size={16} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </>
            ) : (
              <Link to="/login" className="navbar__signin-btn" id="nav-signin-btn">
                <User size={16} />
                <span>Sign In</span>
              </Link>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
