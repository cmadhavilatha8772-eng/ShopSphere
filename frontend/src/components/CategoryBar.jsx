import { Link } from 'react-router-dom';
import { useProducts } from '../context/ProductContext';
import './CategoryBar.css';

export default function CategoryBar() {
  const { categories } = useProducts();

  return (
    <div className="category-bar">
      <div className="category-bar__inner">
        {categories.map((category) => (
          <Link key={category} to={`/category/${encodeURIComponent(category)}`} className="category-bar__item">
            {category}
          </Link>
        ))}
      </div>
    </div>
  );
}
