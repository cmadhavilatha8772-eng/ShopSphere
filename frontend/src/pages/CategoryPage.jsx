import { useParams } from 'react-router-dom';
import { products } from '../data/products';
import ProductCard from '../components/ProductCard';
import './ProductGridPage.css';

export default function CategoryPage() {
  const { slug = '' } = useParams();
  const matches = products.filter((product) => product.category.toLowerCase() === decodeURIComponent(slug).toLowerCase());

  return (
    <div className="grid-page">
      <h1 className="grid-page__title">{decodeURIComponent(slug).replace(/-/g, ' ')}</h1>
      {matches.length === 0 ? (
        <p className="grid-page__empty">No products found in this category yet.</p>
      ) : (
        <div className="grid-page__grid">
          {matches.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}
