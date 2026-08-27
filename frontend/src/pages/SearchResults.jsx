import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchProducts } from '../api/productApi';
import ProductCard from '../components/ProductCard';
import './ProductGridPage.css';

export default function SearchResults() {
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!q) return;
    setLoading(true);
    fetchProducts({ q, size: 40 })
      .then((data) => setProducts(data.content))
      .finally(() => setLoading(false));
  }, [q]);

  return (
    <div className="grid-page">
      <h1 className="grid-page__title">Results for "{q}"</h1>
      {loading ? (
        <p>Searching…</p>
      ) : products.length === 0 ? (
        <p className="grid-page__empty">No products matched your search.</p>
      ) : (
        <div className="grid-page__grid">
          {products.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}
