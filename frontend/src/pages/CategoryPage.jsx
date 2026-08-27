import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { fetchProducts } from '../api/productApi';
import ProductCard from '../components/ProductCard';
import './ProductGridPage.css';

export default function CategoryPage() {
  const { slug } = useParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchProducts({ category: slug, size: 40 })
      .then((data) => setProducts(data.content))
      .finally(() => setLoading(false));
  }, [slug]);

  return (
    <div className="grid-page">
      <h1 className="grid-page__title">{slug.replace(/-/g, ' ')}</h1>
      {loading ? (
        <p>Loading…</p>
      ) : products.length === 0 ? (
        <p className="grid-page__empty">No products found in this category yet.</p>
      ) : (
        <div className="grid-page__grid">
          {products.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}
