import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useProducts } from '../context/ProductContext';
import ProductCard from '../components/ProductCard';
import { SlidersHorizontal, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import './ProductGridPage.css';

const ITEMS_PER_PAGE = 16;

export default function CategoryPage() {
  const { slug = '' } = useParams();
  const { products, categories } = useProducts();
  const decodedSlug = decodeURIComponent(slug).replace(/-/g, ' ').trim();
  const isAllProducts = !slug || decodedSlug.toLowerCase() === 'all' || decodedSlug.toLowerCase() === 'products';
  const categoryName = isAllProducts ? 'All Products' : decodedSlug;

  const [sortBy, setSortBy] = useState('FEATURED');
  const [priceFilter, setPriceFilter] = useState('ALL');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  // Reset page when category or filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [slug, priceFilter, sortBy, inStockOnly]);

  const rawMatches = isAllProducts
    ? products
    : products.filter(
        (product) => (product.category || '').toLowerCase() === decodedSlug.toLowerCase()
      );

  let filtered = rawMatches.filter((p) => {
    if (inStockOnly && p.stock <= 0) return false;
    if (priceFilter === 'UNDER_1000') return p.price < 1000;
    if (priceFilter === '1000_5000') return p.price >= 1000 && p.price <= 5000;
    if (priceFilter === '5000_20000') return p.price > 5000 && p.price <= 20000;
    if (priceFilter === 'ABOVE_20000') return p.price > 20000;
    return true;
  });

  if (sortBy === 'PRICE_LOW') {
    filtered = [...filtered].sort((a, b) => a.price - b.price);
  } else if (sortBy === 'PRICE_HIGH') {
    filtered = [...filtered].sort((a, b) => b.price - a.price);
  } else if (sortBy === 'RATING') {
    filtered = [...filtered].sort((a, b) => (b.rating || 0) - (a.rating || 0));
  } else if (sortBy === 'DISCOUNT') {
    filtered = [...filtered].sort((a, b) => (b.discount || 0) - (a.discount || 0));
  }

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE) || 1;
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedItems = filtered.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="grid-page" id="category-page">
      <div className="grid-page__header">
        <div>
          <h1 className="grid-page__title">{categoryName}</h1>
          <p className="grid-page__sub">
            Showing {filtered.length} products {filtered.length > 0 ? `(Page ${currentPage} of ${totalPages})` : ''}
          </p>
        </div>

        <div className="grid-page__filters-bar">
          {/* Price Range Filter */}
          <div className="filter-select-wrap">
            <SlidersHorizontal size={14} />
            <select
              value={priceFilter}
              onChange={(e) => setPriceFilter(e.target.value)}
              aria-label="Filter by price"
            >
              <option value="ALL">All Prices</option>
              <option value="UNDER_1000">Under ₹1,000</option>
              <option value="1000_5000">₹1,000 - ₹5,000</option>
              <option value="5000_20000">₹5,000 - ₹20,000</option>
              <option value="ABOVE_20000">Above ₹20,000</option>
            </select>
          </div>

          {/* Sort By Filter */}
          <div className="filter-select-wrap">
            <ArrowUpDown size={14} />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
            >
              <option value="FEATURED">Featured</option>
              <option value="PRICE_LOW">Price: Low to High</option>
              <option value="PRICE_HIGH">Price: High to Low</option>
              <option value="RATING">Highest Rated</option>
              <option value="DISCOUNT">Biggest Discount</option>
            </select>
          </div>

          {/* In Stock Toggle */}
          <label className="filter-stock-toggle">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
            />
            <span>In Stock Only</span>
          </label>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="grid-page__empty-state">
          <h2>No products match your criteria</h2>
          <p>Try resetting the price filters or browsing another category.</p>
          <button
            type="button"
            className="btn-reset-filters"
            onClick={() => {
              setPriceFilter('ALL');
              setInStockOnly(false);
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid-page__grid">
            {paginatedItems.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="grid-page__pagination">
              <button
                type="button"
                className="pagination-btn"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                aria-label="Previous page"
              >
                <ChevronLeft size={16} /> Prev
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 2)
                .map((pageNum, idx, arr) => {
                  const prev = arr[idx - 1];
                  const showEllipsis = prev && pageNum - prev > 1;
                  return (
                    <span key={pageNum} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                      {showEllipsis && <span className="pagination-ellipsis">...</span>}
                      <button
                        type="button"
                        className={`pagination-btn ${currentPage === pageNum ? 'active' : ''}`}
                        onClick={() => handlePageChange(pageNum)}
                      >
                        {pageNum}
                      </button>
                    </span>
                  );
                })}

              <button
                type="button"
                className="pagination-btn"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                aria-label="Next page"
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
