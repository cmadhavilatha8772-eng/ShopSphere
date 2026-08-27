import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchCategories } from '../api/productApi';
import './CategoryBar.css';

export default function CategoryBar() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetchCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  if (categories.length === 0) return null;

  return (
    <div className="category-bar">
      <div className="category-bar__inner">
        {categories.map((cat) => (
          <Link key={cat.id} to={`/category/${cat.slug}`} className="category-bar__item">
            {cat.name}
          </Link>
        ))}
      </div>
    </div>
  );
}
