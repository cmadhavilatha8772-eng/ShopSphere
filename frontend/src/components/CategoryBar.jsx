import { Link } from 'react-router-dom';
import { categories } from '../data/products';
import './CategoryBar.css';

export default function CategoryBar() {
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
