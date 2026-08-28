import { Link } from 'react-router-dom';
import { useProducts } from '../context/ProductContext';
import ProductCard from '../components/ProductCard';
import { 
  Sparkles, 
  Truck, 
  ShieldCheck, 
  RotateCcw, 
  Percent, 
  ArrowRight, 
  Flame, 
  Grid,
  Database,
  CheckCircle2
} from 'lucide-react';
import './Home.css';

export default function Home() {
  const { products, categories, isFirestoreLive } = useProducts();

  const dealsProducts = products.filter((p) => (p.discount && p.discount >= 25) || p.badge === 'Mega Deal').slice(0, 8);
  const electronics = products.filter((p) => p.category === 'Electronics' || p.category === 'Mobiles' || p.category === 'Laptops').slice(0, 8);
  const fashion = products.filter((p) => p.category === "Men's Fashion" || p.category === "Women's Fashion" || p.category === 'Fashion' || p.category === 'Watches' || p.category === 'Shoes').slice(0, 8);
  const homeKitchen = products.filter((p) => p.category === 'Home & Kitchen' || p.category === 'Home').slice(0, 8);
  const featuredTrending = products.filter((p) => p.featured || p.rating >= 4.7).slice(0, 12);

  return (
    <div className="home" id="home-view">
      {/* Hero Banner */}
      <section className="home__hero">
        <div className="home__hero-inner">
          <div className="home__hero-text">
            <span className="home__hero-eyebrow">
              <Sparkles size={14} /> Mega Autumn Super Sale Live • {products.length}+ Items
            </span>
            <h1>Everything you need, delivered right to your door.</h1>
            <p className="home__hero-sub">
              Explore smartphones, premium audio, designer fashion, sports gear, and home essentials with verified authentic brand warranties.
            </p>
            <div className="home__hero-actions">
              <a href="#deals" className="btn-hero-primary">
                <Flame size={16} /> Explore Deals (Up to 50% Off)
              </a>
              <Link to="/products" className="btn-hero-secondary">
                <Grid size={15} /> View Full Catalog ({products.length} items)
              </Link>
            </div>
          </div>

          <div className="home__hero-promo-card">
            <div className="promo-badge">PROMO CODE</div>
            <h3>Save 20% Extra</h3>
            <p>Use code <strong>SAVE20</strong> on orders over ₹1,000 at checkout</p>
            <div className="promo-tag">Instant Discount Applied</div>
          </div>
        </div>
      </section>

      {/* Trust Highlights Bar */}
      <section className="home__perks-bar">
        <div className="perks-container">
          <div className="perk-box">
            <Truck size={22} className="perk-ico" />
            <div>
              <strong>Free Express Shipping</strong>
              <span>On all prepaid orders across India</span>
            </div>
          </div>
          <div className="perk-box">
            <ShieldCheck size={22} className="perk-ico" />
            <div>
              <strong>100% Genuine Products</strong>
              <span>Direct authorized brand warranty</span>
            </div>
          </div>
          <div className="perk-box">
            <RotateCcw size={22} className="perk-ico" />
            <div>
              <strong>7-Day Easy Returns</strong>
              <span>No questions asked replacements</span>
            </div>
          </div>
          <div className="perk-box">
            <Percent size={22} className="perk-ico" />
            <div>
              <strong>Best Price Guarantee</strong>
              <span>Unbeatable festive mega offers</span>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid Banner */}
      <section className="home__section" id="featured-categories">
        <div className="section-header">
          <div>
            <h2 className="section-title">Popular Categories</h2>
            <p className="section-sub">Browse top categories handpicked for quality and value</p>
          </div>
          <Link to="/products" className="section-link">
            See all categories <ArrowRight size={16} />
          </Link>
        </div>

        <div className="category-cards-grid">
          {categories.slice(0, 8).map((cat) => (
            <Link key={cat} to={`/category/${encodeURIComponent(cat)}`} className="cat-card">
              <span className="cat-card__title">{cat}</span>
              <span className="cat-card__action">Explore →</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Lightning Deals Section */}
      <section className="home__section" id="deals">
        <div className="section-header">
          <div className="header-with-badge">
            <div className="deal-flame"><Flame size={18} /></div>
            <div>
              <h2 className="section-title">Lightning Deals & Steals</h2>
              <p className="section-sub">Massive price drops on top-selling items</p>
            </div>
          </div>
          <Link to="/category/Electronics" className="section-link">
            View all deals <ArrowRight size={16} />
          </Link>
        </div>

        <div className="products-grid-scroll">
          {dealsProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Electronics & Gadgets */}
      <section className="home__section" id="electronics-showcase">
        <div className="section-header">
          <div>
            <h2 className="section-title">Electronics & Tech Gadgets</h2>
            <p className="section-sub">Next-generation audio, laptops, smartphones and monitors</p>
          </div>
          <Link to="/category/Electronics" className="section-link">
            See more <ArrowRight size={16} />
          </Link>
        </div>

        <div className="products-grid-scroll">
          {electronics.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Fashion & Lifestyle */}
      <section className="home__section" id="fashion-showcase">
        <div className="section-header">
          <div>
            <h2 className="section-title">Trending Fashion & Watches</h2>
            <p className="section-sub">Elevate your daily wardrobe with curated apparel and timepieces</p>
          </div>
          <Link to="/category/Fashion" className="section-link">
            See more <ArrowRight size={16} />
          </Link>
        </div>

        <div className="products-grid-scroll">
          {fashion.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Home & Kitchen */}
      <section className="home__section" id="home-showcase">
        <div className="section-header">
          <div>
            <h2 className="section-title">Home, Kitchen & Decor</h2>
            <p className="section-sub">Upgrade your living space with modern lighting and kitchenware</p>
          </div>
          <Link to="/category/Home%20%26%20Kitchen" className="section-link">
            See more <ArrowRight size={16} />
          </Link>
        </div>

        <div className="products-grid-scroll">
          {homeKitchen.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Featured / Trending 12 Items */}
      <section className="home__section" id="featured-trending">
        <div className="section-header">
          <div>
            <h2 className="section-title">Featured & Highest Rated</h2>
            <p className="section-sub">Customer favorites with 4.5+ star verified ratings</p>
          </div>
          <Link to="/products" className="section-link">
            Browse all {products.length} products <ArrowRight size={16} />
          </Link>
        </div>

        <div className="products-grid-scroll">
          {featuredTrending.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
