import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useProducts } from '../context/ProductContext';
import ProductCard from '../components/ProductCard';
import { Search, SlidersHorizontal, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import './ProductGridPage.css';

const ITEMS_PER_PAGE = 16;

export default function SearchResults() {
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const { searchProducts } = useProducts();
  const rawResults = searchProducts(q);

  const [sortBy, setSortBy] = useState('FEATURED');
  const [priceFilter, setPriceFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setCurrentPage(1);
  }, [q, priceFilter, sortBy]);

  let filtered = rawResults.filter((p) => {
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
    <div className="grid-page" id="search-results-page">
      <div className="grid-page__header">
        <div>
          <h1 className="grid-page__title">Search results for "{q}"</h1>
          <p className="grid-page__sub">
            Found {filtered.length} matching products {filtered.length > 0 ? `(Showing ${startIndex + 1}–${Math.min(startIndex + ITEMS_PER_PAGE, filtered.length)})` : ''}
          </p>
        </div>

        {rawResults.length > 0 && (
          <div className="grid-page__filters-bar">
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
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="grid-page__empty-state">
          <Search size={44} />
          <h2>No matching products found</h2>
          <p>Try checking your spelling or searching for a broader keyword.</p>
          <Link to="/" className="btn-reset-filters">Browse All Products</Link>
        </div>
      ) : (
        <>
          <div className="grid-page__grid">
            {paginatedItems.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>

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
