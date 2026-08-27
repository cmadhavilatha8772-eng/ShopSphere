import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getProduct } from '../data/products';
import { useCart } from '../context/CartContext';
import './ProductDetail.css';

export default function ProductDetail() {
  const { id } = useParams();
  const product = getProduct(id);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(product?.image);
  const [message, setMessage] = useState('');
  const { addItem } = useCart();
  const navigate = useNavigate();
  const handleAddToCart = () => { addItem(product.id, quantity); setMessage('Added to cart!'); };

  if (!product) return <p className="product-detail__status">Product not found.</p>;

  return (
    <div className="product-detail">
      <div className="product-detail__image">
        <img src={selectedImage || product.image} alt={product.title} />
      </div>
      <div className="product-detail__thumbs">{product.additionalImages.map((image, index) => <button key={index} onClick={() => setSelectedImage(image)}><img src={image} alt={`${product.title} view ${index + 1}`} /></button>)}</div>
      <div className="product-detail__info">
        <p className="product-detail__brand">{product.brand}</p>
        <h1>{product.title}</h1>
        {product.rating && (
          <p className="product-detail__rating">★ {product.rating} · {product.reviewCount} reviews</p>
        )}
        <div className="product-detail__price-row">
          <span className="product-detail__price">₹{Number(product.price).toLocaleString('en-IN')}</span>
          <span className="product-detail__mrp">₹{Number(product.originalPrice).toLocaleString('en-IN')}</span>
          <span className="product-detail__discount">{product.discount}% off</span>
        </div>
        <p className="product-detail__description">{product.description}</p>
        <p className="product-detail__stock">
          {product.stock > 0 ? `In stock (${product.stock} available)` : 'Out of stock'}
        </p>
        <div className="product-detail__quantity"><button onClick={() => setQuantity(Math.max(1, quantity - 1))}>−</button><span>{quantity}</span><button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}>+</button></div>
        <button className="product-detail__cta" onClick={handleAddToCart} disabled={product.stock === 0}>Add to cart</button>
        <button className="product-detail__buy" onClick={() => { handleAddToCart(); navigate('/checkout'); }}>Buy now</button>
        <button className="product-detail__wishlist" onClick={() => { localStorage.setItem('shopsphere_wishlist', JSON.stringify([...new Set([...JSON.parse(localStorage.getItem('shopsphere_wishlist') || '[]'), product.id])])); setMessage('Added to wishlist!'); }}>Add to wishlist</button>
        {message && <p className="product-detail__message">{message}</p>}
      </div>
    </div>
  );
}
