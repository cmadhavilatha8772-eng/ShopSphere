import { useEffect, useState } from 'react';
import { fetchProducts } from '../api/productApi';
import ProductCard from '../components/ProductCard';
import './Home.css';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts({ size: 24 })
      .then((data) => setProducts(data.content))
      .finally(() => setLoading(false));
  }, []);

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
        <h2>Picked for you</h2>
        {loading ? (
          <p className="home__loading">Loading products…</p>
        ) : (
          <div className="home__grid">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
