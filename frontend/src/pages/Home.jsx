import { Link } from 'react-router-dom';
import { products, categories } from '../data/products';
import ProductCard from '../components/ProductCard';
import './Home.css';

export default function Home() {
  return (
    <div className="home">
      <section className="home__hero">
        <div className="home__hero-text">
          <p className="home__hero-eyebrow">Dusk market, open all day</p>
          <h1>Everything you need, delivered to your door.</h1>
          <p className="home__hero-sub">Electronics, fashion, home essentials and more — all in one sphere.</p>
        </div>
      </section>

      <section className="home__products">
        <h2>Shop by category</h2>
        <div className="home__categories">{categories.slice(0, 8).map((category) => <Link key={category} to={`/category/${encodeURIComponent(category)}`}>{category}</Link>)}</div>
        <h2>Picked for you</h2>
        <div className="home__grid">
            {products.slice(0, 12).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
        </div>
        {["Today's Deals", 'Best Sellers', 'Electronics', 'Fashion', 'Home & Kitchen', 'Beauty'].map((section) => {
          const sectionProducts = products.filter((product) => section === "Today's Deals" || section === 'Best Sellers' ? product.discount >= 15 : product.category.toLowerCase().includes(section.toLowerCase().split(' ')[0]));
          return <section className="home__products home__subsection" key={section}><h2>{section}</h2><div className="home__grid">{sectionProducts.slice(0, 4).map((product) => <ProductCard key={product.id} product={product} />)}</div></section>;
        })}
      </section>
    </div>
  );
}
