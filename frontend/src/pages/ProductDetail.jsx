import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useProducts } from '../context/ProductContext';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { getLocalReviews, saveLocalReview } from '../services/api';
import { saveWishlistItemToFirestore, removeWishlistItemFromFirestore } from '../services/wishlistService';
import ProductCard from '../components/ProductCard';
import { 
  Star, 
  Truck, 
  ShieldCheck, 
  RotateCcw, 
  Heart, 
  ShoppingBag, 
  Check, 
  Share2,
  ThumbsUp,
  MessageSquare
} from 'lucide-react';
import './ProductDetail.css';

export default function ProductDetail() {
  const { id } = useParams();
  const { getProduct, products } = useProducts();
  const product = getProduct(id);
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { user, isAuthenticated } = useAuth();

  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState('');
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [addedNotice, setAddedNotice] = useState(false);
  const [shareNotice, setShareNotice] = useState(false);

  // Reviews state
  const [reviews, setReviews] = useState([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedImage(product.image);
      setQuantity(1);
      window.scrollTo(0, 0);

      // Check wishlist
      try {
        const wishlist = JSON.parse(localStorage.getItem('shopsphere_wishlist') || '[]');
        setIsWishlisted(wishlist.includes(product.id));
      } catch {
        setIsWishlisted(false);
      }

      // Load reviews
      const prodReviews = getLocalReviews(product.id);
      setReviews(prodReviews);
    }
  }, [id, product]);

  if (!product) {
    return (
      <div className="product-detail__not-found">
        <h2>Product not found</h2>
        <p>The product you are looking for does not exist or has been removed.</p>
        <Link to="/" className="product-detail__back-btn">Back to Shop</Link>
      </div>
    );
  }

  const handleAddToCart = () => {
    addItem(product.id, quantity);
    setAddedNotice(true);
    setTimeout(() => setAddedNotice(false), 2000);
  };

  const handleBuyNow = () => {
    addItem(product.id, quantity);
    navigate('/checkout');
  };

  const handleToggleWishlist = () => {
    try {
      const wishlist = JSON.parse(localStorage.getItem('shopsphere_wishlist') || '[]');
      const next = wishlist.includes(product.id)
        ? wishlist.filter((item) => item !== product.id)
        : [...wishlist, product.id];
      localStorage.setItem('shopsphere_wishlist', JSON.stringify(next));
      setIsWishlisted(!isWishlisted);
      window.dispatchEvent(new Event('storage'));
    } catch (e) {
      console.error(e);
    }
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setShareNotice(true);
    setTimeout(() => setShareNotice(false), 2000);
  };

  const handleSubmitReview = (e) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;

    setSubmittingReview(true);
    const authorName = reviewAuthor.trim() || user?.name || user?.email?.split('@')[0] || 'Customer';
    const newRev = saveLocalReview({
      productId: product.id,
      userName: authorName,
      rating: reviewRating,
      comment: reviewComment.trim()
    });

    setReviews([newRev, ...reviews]);
    setReviewComment('');
    setSubmittingReview(false);
    setReviewSuccess(true);
    setTimeout(() => setReviewSuccess(false), 3000);
  };

  const relatedProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const imagesList = [
    product.image,
    ...(product.additionalImages || [])
  ].filter(Boolean);

  const discountAmount = (product.originalPrice || Math.round(product.price * 1.2)) - product.price;

  return (
    <div className="product-detail-page">
      {/* Breadcrumb */}
      <nav className="product-detail__breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to={`/category/${encodeURIComponent(product.category)}`}>{product.category}</Link>
        <span>/</span>
        <span className="current">{product.title}</span>
      </nav>

      <div className="product-detail__main">
        {/* Gallery */}
        <div className="product-detail__gallery">
          <div className="product-detail__hero-img-wrap">
            <img src={selectedImage || product.image} alt={product.title} />
            <button 
              type="button" 
              className={`product-detail__wishlist-float ${isWishlisted ? 'saved' : ''}`}
              onClick={handleToggleWishlist}
              title={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            >
              <Heart size={20} fill={isWishlisted ? '#e53e3e' : 'none'} color={isWishlisted ? '#e53e3e' : '#4a5568'} />
            </button>
          </div>

          {imagesList.length > 1 && (
            <div className="product-detail__thumbs">
              {imagesList.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={`product-detail__thumb ${selectedImage === img ? 'active' : ''}`}
                  onClick={() => setSelectedImage(img)}
                >
                  <img src={img} alt={`view ${idx + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="product-detail__info">
          <div className="product-detail__brand-tag">{product.brand || product.category}</div>
          <h1 className="product-detail__title">{product.title}</h1>

          {/* Rating Summary */}
          <div className="product-detail__rating-bar">
            <div className="product-detail__stars">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  size={16}
                  fill={i < Math.floor(product.rating || 4.5) ? '#F2A93B' : 'none'}
                  color="#F2A93B"
                />
              ))}
              <span className="product-detail__rating-val">{product.rating || 4.5}</span>
            </div>
            <span className="product-detail__review-count">
              ({(product.reviewCount || 0) + reviews.length} customer ratings)
            </span>
            <button type="button" className="product-detail__share-btn" onClick={handleShare}>
              <Share2 size={15} /> {shareNotice ? 'Link copied!' : 'Share'}
            </button>
          </div>

          {/* Pricing */}
          <div className="product-detail__pricing">
            <div className="product-detail__current-price">
              ₹{Number(product.price).toLocaleString('en-IN')}
            </div>
            {product.originalPrice && product.originalPrice > product.price && (
              <>
                <div className="product-detail__mrp">
                  ₹{Number(product.originalPrice).toLocaleString('en-IN')}
                </div>
                <div className="product-detail__discount-pill">
                  {product.discount || Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
                </div>
              </>
            )}
          </div>
          <p className="product-detail__tax-note">Inclusive of all taxes. Free shipping across India.</p>

          {/* Stock state */}
          <div className="product-detail__stock-status">
            {product.stock > 5 ? (
              <span className="in-stock"><Check size={14} /> In Stock ({product.stock} units available)</span>
            ) : product.stock > 0 ? (
              <span className="low-stock">Hurry! Only {product.stock} left in stock</span>
            ) : (
              <span className="out-stock">Currently Out of Stock</span>
            )}
          </div>

          {/* Description */}
          <div className="product-detail__desc-box">
            <h3>Overview</h3>
            <p>{product.description}</p>
          </div>

          {/* Quantity & CTA */}
          {product.stock > 0 && (
            <div className="product-detail__actions-group">
              <div className="product-detail__qty-selector">
                <span className="qty-label">Qty:</span>
                <div className="qty-controls">
                  <button 
                    type="button" 
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                  >
                    −
                  </button>
                  <span className="qty-num">{quantity}</span>
                  <button 
                    type="button" 
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    disabled={quantity >= product.stock}
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="product-detail__buttons">
                <button
                  type="button"
                  className={`btn-add-cart ${addedNotice ? 'added' : ''}`}
                  onClick={handleAddToCart}
                >
                  <ShoppingBag size={18} />
                  {addedNotice ? 'Added to Cart!' : 'Add to Cart'}
                </button>

                <button
                  type="button"
                  className="btn-buy-now"
                  onClick={handleBuyNow}
                >
                  Buy Now
                </button>
              </div>
            </div>
          )}

          {/* Trust Guarantees */}
          <div className="product-detail__perks">
            <div className="perk-item">
              <Truck size={20} className="perk-icon" />
              <div>
                <strong>Express Delivery</strong>
                <p>Delivered within 2–4 business days</p>
              </div>
            </div>
            <div className="perk-item">
              <RotateCcw size={20} className="perk-icon" />
              <div>
                <strong>7 Days Replacement</strong>
                <p>Easy doorstep return or exchange</p>
              </div>
            </div>
            <div className="perk-item">
              <ShieldCheck size={20} className="perk-icon" />
              <div>
                <strong>100% Genuine Guarantee</strong>
                <p>Direct from verified brand partners</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <section className="product-detail__reviews-section" id="reviews">
        <div className="reviews-header">
          <h2>Customer Reviews & Ratings</h2>
          <span className="reviews-summary-badge">
            ★ {product.rating || 4.5} out of 5
          </span>
        </div>

        <div className="reviews-grid">
          {/* Reviews List */}
          <div className="reviews-list">
            {reviews.length === 0 ? (
              <p className="no-reviews">No customer reviews yet. Be the first to review this product!</p>
            ) : (
              reviews.map((rev) => (
                <div key={rev.id} className="review-card">
                  <div className="review-card__header">
                    <div className="review-card__user">
                      <div className="review-card__avatar">{rev.userName.charAt(0).toUpperCase()}</div>
                      <div>
                        <strong>{rev.userName}</strong>
                        <span className="review-card__verified"><ShieldCheck size={12} /> Verified Buyer</span>
                      </div>
                    </div>
                    <span className="review-card__date">{rev.createdAt}</span>
                  </div>
                  <div className="review-card__stars">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={14}
                        fill={i < rev.rating ? '#F2A93B' : 'none'}
                        color="#F2A93B"
                      />
                    ))}
                  </div>
                  <p className="review-card__comment">{rev.comment}</p>
                </div>
              ))
            )}
          </div>

          {/* Write a Review Form */}
          <div className="write-review-card">
            <h3><MessageSquare size={18} /> Write a Review</h3>
            <form onSubmit={handleSubmitReview}>
              <label>
                Your Rating
                <div className="rating-select-stars">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className={`star-select-btn ${star <= reviewRating ? 'active' : ''}`}
                      onClick={() => setReviewRating(star)}
                    >
                      <Star size={22} fill={star <= reviewRating ? '#F2A93B' : 'none'} color="#F2A93B" />
                    </button>
                  ))}
                  <span className="star-select-label">({reviewRating} / 5 Stars)</span>
                </div>
              </label>

              {!isAuthenticated && (
                <label>
                  Your Name
                  <input
                    type="text"
                    placeholder="e.g. Rahul Sharma"
                    value={reviewAuthor}
                    onChange={(e) => setReviewAuthor(e.target.value)}
                    required
                  />
                </label>
              )}

              <label>
                Your Review
                <textarea
                  rows={4}
                  placeholder="What did you like or dislike about this product?"
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  required
                />
              </label>

              {reviewSuccess && (
                <p className="review-success-msg">Thank you! Your review has been published.</p>
              )}

              <button type="submit" className="submit-review-btn" disabled={submittingReview}>
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="product-detail__related">
          <h2>Similar in {product.category}</h2>
          <div className="product-detail__related-grid">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
