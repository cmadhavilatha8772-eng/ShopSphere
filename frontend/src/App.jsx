import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProductProvider } from './context/ProductContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import CategoryBar from './components/CategoryBar';
import Footer from './components/Footer';
import InfoPage from './components/InfoPage';
import Home from './pages/Home';
import ProductDetail from './pages/ProductDetail';
import CategoryPage from './pages/CategoryPage';
import SearchResults from './pages/SearchResults';
import Cart from './pages/Cart';
import Login from './pages/Login';
import Register from './pages/Register';
import VerifyEmail from './pages/VerifyEmail';
import Wishlist from './pages/Wishlist';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import Admin from './pages/Admin';

const infoContent = {
  about: { title: 'About ShopSphere', body: 'ShopSphere is a demo full-stack marketplace built to showcase a Spring Boot + React e-commerce architecture: catalog browsing, authentication, and cart management end to end.' },
  careers: { title: 'Careers', body: 'This is a portfolio project and does not have open roles — but if this were real, this is where openings would be listed.' },
  press: { title: 'Press releases', body: 'No press releases yet — this is a demo project.' },
  contact: { title: 'Contact us', body: 'This is a demo project without a live support team. In a production build, this page would route to a support form or live chat.' },
  help: { title: 'Help centre', body: 'Common questions about orders, returns, and account management would live here.' },
  sell: { title: 'Sell on ShopSphere', body: 'Seller onboarding is not implemented in this demo — this page illustrates where that flow would begin.' },
  affiliate: { title: 'Become an affiliate', body: 'Affiliate program details would be described here in a production version of the app.' },
  returns: { title: 'Returns & replacements', body: 'Return policy details would be described here. This demo does not process real orders.' },
  shipping: { title: 'Shipping rates & policies', body: 'Shipping details would be described here in a production version of the app.' },
  privacy: { title: 'Privacy policy', body: 'This demo app does not collect real personal data beyond what you enter locally for testing.' },
};

function InfoRoute({ slug }) {
  const content = infoContent[slug] || { title: 'Page not found', body: 'This page does not exist yet.' };
  return <InfoPage title={content.title}><p>{content.body}</p></InfoPage>;
}

export default function App() {
  return (
    <AuthProvider>
      <ProductProvider>
        <CartProvider>
          <Navbar />
          <CategoryBar />
          <main>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/category/:slug" element={<CategoryPage />} />
              <Route path="/products" element={<CategoryPage />} />
              <Route path="/search" element={<SearchResults />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signin" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/signup" element={<Register />} />
              <Route path="/verify-email" element={<VerifyEmail />} />
              <Route path="/wishlist" element={<Wishlist />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/admin" element={<Admin />} />
              {Object.keys(infoContent).map((slug) => (
                <Route key={slug} path={`/info/${slug}`} element={<InfoRoute slug={slug} />} />
              ))}
            </Routes>
          </main>
          <Footer />
        </CartProvider>
      </ProductProvider>
    </AuthProvider>
  );
}
