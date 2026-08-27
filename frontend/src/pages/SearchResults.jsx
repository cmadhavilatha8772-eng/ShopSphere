import { useSearchParams } from 'react-router-dom';
import { searchProducts } from '../data/products';
import ProductCard from '../components/ProductCard';
import './ProductGridPage.css';

export default function SearchResults() {
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const products = searchProducts(q);

  return (
    <div className="grid-page">
      <h1 className="grid-page__title">Results for "{q}"</h1>
      {products.length === 0 ? (
        <p className="grid-page__empty">No products found</p>
      ) : (
        <div className="grid-page__grid">
          {products.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}
