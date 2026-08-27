import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__col">
          <h4>Get to know us</h4>
          <Link to="/info/about">About ShopSphere</Link>
          <Link to="/info/careers">Careers</Link>
          <Link to="/info/press">Press releases</Link>
        </div>
        <div className="footer__col">
          <h4>Connect with us</h4>
          <Link to="/info/contact">Contact us</Link>
          <Link to="/info/help">Help centre</Link>
        </div>
        <div className="footer__col">
          <h4>Make money with us</h4>
          <Link to="/info/sell">Sell on ShopSphere</Link>
          <Link to="/info/affiliate">Become an affiliate</Link>
        </div>
        <div className="footer__col">
          <h4>Let us help you</h4>
          <Link to="/info/returns">Returns &amp; replacements</Link>
          <Link to="/info/shipping">Shipping rates &amp; policies</Link>
          <Link to="/info/privacy">Privacy policy</Link>
        </div>
      </div>
      <div className="footer__bottom">
        <span className="footer__logo">Shop<b>Sphere</b></span>
        <p>Demo portfolio project — not affiliated with any real marketplace. © {new Date().getFullYear()}</p>
      </div>
    </footer>
  );
}
