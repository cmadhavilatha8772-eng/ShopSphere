import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useProducts } from '../context/ProductContext';
import {
  addProductToFirestore,
  updateProductInFirestore,
  deleteProductFromFirestore,
  migrateCatalogToFirestore,
  checkProductDuplicateOrSimilar
} from '../services/productService';
import {
  subscribeCategories,
  addCategoryToFirestore,
  deleteCategoryFromFirestore
} from '../services/categoryService';
import {
  subscribeAllOrders,
  updateOrderStatusInFirestore
} from '../services/orderService';
import {
  subscribeCoupons,
  addCouponToFirestore,
  toggleCouponInFirestore,
  deleteCouponFromFirestore,
  seedInitialCouponsToFirestore
} from '../services/couponService';
import { subscribeAllUsers } from '../services/userService';
import {
  subscribeMembershipConfig,
  reconcileMemberCount,
  deleteMemberAtomic
} from '../services/membershipService';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Tag,
  Users,
  Plus,
  Edit2,
  Trash2,
  TrendingUp,
  DollarSign,
  AlertTriangle,
  CheckCircle2,
  Search,
  ArrowUpRight,
  ShieldCheck,
  RefreshCw,
  X,
  Upload,
  Database,
  Layers,
  FolderPlus,
  Check,
  AlertCircle
} from 'lucide-react';
import './Admin.css';

export default function Admin() {
  const { user, isAdmin } = useAuth();
  const { products, categories, runMigration, isFirestoreLive } = useProducts();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview'); // overview, products, categories, orders, coupons, customers, migration
  const [ordersList, setOrdersList] = useState([]);
  const [couponsList, setCouponsList] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [categoriesList, setCategoriesList] = useState([]);
  const [searchProduct, setSearchProduct] = useState('');

  // Modals & Action States
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deletingProductId, setDeletingProductId] = useState(null);
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  const [deletingCategoryId, setDeletingCategoryId] = useState(null);
  const [showAddCouponModal, setShowAddCouponModal] = useState(false);
  const [deletingCouponId, setDeletingCouponId] = useState(null);
  const [deletingUserId, setDeletingUserId] = useState(null);
  const [actionNotice, setActionNotice] = useState(null);
  const [isReconcilingMembers, setIsReconcilingMembers] = useState(false);

  // Membership Config State
  const [membershipConfig, setMembershipConfig] = useState({
    memberCount: 0,
    maxMembers: 100,
    isFull: false,
    availableSlots: 100
  });

  // Migration State
  const [isMigrating, setIsMigrating] = useState(false);
  const [migrationProgress, setMigrationProgress] = useState(null);

  // Form states
  const [productForm, setProductForm] = useState({
    title: '',
    sku: '',
    brand: '',
    category: 'Electronics',
    price: '',
    originalPrice: '',
    stock: 50,
    badge: '',
    description: '',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60'
  });
  const [productImageFile, setProductImageFile] = useState(null);
  const [isSavingProduct, setIsSavingProduct] = useState(false);

  // Compute live duplicate / similarity check for Add Product form
  const addProductValidation = checkProductDuplicateOrSimilar(productForm, products);

  const [categoryForm, setCategoryForm] = useState({
    name: '',
    description: '',
    imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60'
  });

  const [couponForm, setCouponForm] = useState({
    code: '',
    discountPercentage: 15,
    minimumOrderAmount: 1000
  });

  // Subscribe to real-time collections
  useEffect(() => {
    // 1. Orders
    const unsubOrders = subscribeAllOrders((orders) => {
      setOrdersList(orders);
    });

    // 2. Coupons
    const unsubCoupons = subscribeCoupons((coupons) => {
      setCouponsList(coupons);
    });

    // 3. Categories
    const unsubCategories = subscribeCategories((cats) => {
      setCategoriesList(cats);
    });

    // 4. Users
    const unsubUsers = subscribeAllUsers((users) => {
      setUsersList(users);
    });

    // 5. Membership Config
    const unsubMembership = subscribeMembershipConfig((cfg) => {
      setMembershipConfig(cfg);
    });

    return () => {
      unsubOrders();
      unsubCoupons();
      unsubCategories();
      unsubUsers();
      unsubMembership();
    };
  }, []);

  const showNotification = (msg, type = 'success') => {
    setActionNotice({ msg, type });
    setTimeout(() => setActionNotice(null), 4000);
  };

  // Reconcile Member Count with actual unique users
  const handleReconcileMembers = async () => {
    setIsReconcilingMembers(true);
    try {
      const res = await reconcileMemberCount();
      showNotification(`Membership counter successfully synchronized to ${res.memberCount} / ${res.maxMembers} members!`);
    } catch (err) {
      showNotification(`Failed to reconcile members: ${err.message}`, 'error');
    } finally {
      setIsReconcilingMembers(false);
    }
  };

  // Handle Member Deletion
  const confirmDeleteMember = async () => {
    if (!deletingUserId) return;
    try {
      await deleteMemberAtomic(deletingUserId);
      showNotification(`Member ${deletingUserId} removed. 1 membership slot has been freed!`);
      setDeletingUserId(null);
    } catch (err) {
      showNotification(`Failed to delete member: ${err.message}`, 'error');
    }
  };

  // Handle Product Add
  const handleCreateProduct = async (e) => {
    e.preventDefault();
    if (addProductValidation.isDuplicate || addProductValidation.isSimilar) {
      showNotification(addProductValidation.reason, 'error');
      return;
    }

    setIsSavingProduct(true);
    try {
      await addProductToFirestore(
        {
          title: productForm.title,
          name: productForm.title,
          sku: productForm.sku,
          brand: productForm.brand || 'ShopSphere',
          category: productForm.category,
          price: Number(productForm.price),
          originalPrice: Number(productForm.originalPrice || productForm.price * 1.2),
          stock: Number(productForm.stock),
          badge: productForm.badge || '',
          description: productForm.description,
          image: productForm.image,
          imageUrl: productForm.image
        },
        productImageFile,
        products
      );

      showNotification(`Product "${productForm.title}" created in Firestore successfully!`);
      setShowAddProductModal(false);
      setProductImageFile(null);
      setProductForm({
        title: '',
        sku: '',
        brand: '',
        category: 'Electronics',
        price: '',
        originalPrice: '',
        stock: 50,
        badge: '',
        description: '',
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60'
      });
    } catch (err) {
      showNotification(`Failed to create product: ${err.message}`, 'error');
    } finally {
      setIsSavingProduct(false);
    }
  };

  // Handle Product Edit
  const handleSaveEditProduct = async (e) => {
    e.preventDefault();
    if (!editingProduct) return;
    setIsSavingProduct(true);
    try {
      await updateProductInFirestore(
        editingProduct.id,
        {
          title: editingProduct.title,
          name: editingProduct.title,
          price: Number(editingProduct.price),
          stock: Number(editingProduct.stock),
          category: editingProduct.category,
          brand: editingProduct.brand || 'ShopSphere',
          description: editingProduct.description || '',
          image: editingProduct.image || editingProduct.imageUrl
        },
        productImageFile
      );

      showNotification(`Product updated successfully!`);
      setEditingProduct(null);
      setProductImageFile(null);
    } catch (err) {
      showNotification(`Failed to update product: ${err.message}`, 'error');
    } finally {
      setIsSavingProduct(false);
    }
  };

  // Handle Product Delete
  const confirmDeleteProduct = async () => {
    if (!deletingProductId) return;
    try {
      await deleteProductFromFirestore(deletingProductId);
      showNotification('Product removed from catalog.');
      setDeletingProductId(null);
    } catch (err) {
      showNotification(`Failed to delete product: ${err.message}`, 'error');
    }
  };

  // Handle Category Add
  const handleCreateCategory = async (e) => {
    e.preventDefault();
    try {
      await addCategoryToFirestore(categoryForm);
      showNotification(`Category "${categoryForm.name}" created in Firestore!`);
      setShowAddCategoryModal(false);
      setCategoryForm({
        name: '',
        description: '',
        imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60'
      });
    } catch (err) {
      showNotification(`Failed to create category: ${err.message}`, 'error');
    }
  };

  // Handle Category Delete
  const confirmDeleteCategory = async () => {
    if (!deletingCategoryId) return;
    try {
      await deleteCategoryFromFirestore(deletingCategoryId);
      showNotification('Category removed successfully.');
      setDeletingCategoryId(null);
    } catch (err) {
      showNotification(`Failed to delete category: ${err.message}`, 'error');
    }
  };

  // Handle Order Status Update
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await updateOrderStatusInFirestore(orderId, newStatus);
      showNotification(`Order #${orderId} status updated to ${newStatus}`);
    } catch (err) {
      showNotification(`Failed to update order status: ${err.message}`, 'error');
    }
  };

  // Handle Coupon Create
  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    try {
      await addCouponToFirestore(couponForm);
      showNotification(`Coupon ${couponForm.code} created!`);
      setShowAddCouponModal(false);
      setCouponForm({
        code: '',
        discountPercentage: 15,
        minimumOrderAmount: 1000
      });
    } catch (err) {
      showNotification(`Failed to create coupon: ${err.message}`, 'error');
    }
  };

  // Handle Coupon Toggle
  const handleToggleCoupon = async (coupon) => {
    try {
      await toggleCouponInFirestore(coupon.id || coupon.code, coupon.active);
      showNotification(`Coupon ${coupon.code} updated.`);
    } catch (err) {
      showNotification(`Failed to toggle coupon: ${err.message}`, 'error');
    }
  };

  // Handle Coupon Delete
  const confirmDeleteCoupon = async () => {
    if (!deletingCouponId) return;
    try {
      await deleteCouponFromFirestore(deletingCouponId);
      showNotification('Coupon deleted.');
      setDeletingCouponId(null);
    } catch (err) {
      showNotification(`Failed to delete coupon: ${err.message}`, 'error');
    }
  };

  // Run Firestore Catalog Migration
  const handleStartMigration = async () => {
    setIsMigrating(true);
    try {
      await runMigration((progress) => {
        setMigrationProgress(progress);
      });
      await seedInitialCouponsToFirestore();
      showNotification('Migration complete! All 520+ products, categories, and coupons are now live in Firestore.');
    } catch (err) {
      showNotification(`Migration error: ${err.message}`, 'error');
    } finally {
      setIsMigrating(false);
    }
  };

  // Calculated Overview Stats
  const totalRevenue = ordersList
    .filter((o) => o.status !== 'CANCELLED')
    .reduce((sum, o) => sum + (Number(o.totalAmount || o.total) || 0), 0);
  const totalOrdersCount = ordersList.length;
  const totalProductsCount = products.length;
  const lowStockCount = products.filter((p) => Number(p.stock) < 10).length;

  const filteredProducts = products.filter((p) => {
    const term = searchProduct.toLowerCase();
    return (
      (p.title || p.name || '').toLowerCase().includes(term) ||
      (p.category || '').toLowerCase().includes(term) ||
      (p.brand || '').toLowerCase().includes(term) ||
      String(p.id).includes(term)
    );
  });

  return (
    <div className="admin-container" id="admin-management-view">
      {/* Action Notification Toast */}
      {actionNotice && (
        <div className={`admin-toast ${actionNotice.type === 'error' ? 'toast-error' : 'toast-success'}`}>
          {actionNotice.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
          <span>{actionNotice.msg}</span>
        </div>
      )}

      {/* Admin Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar__brand">
          <ShieldCheck size={26} className="admin-brand-icon" />
          <div>
            <h2>Admin Console</h2>
            <span className="admin-env-tag">ShopSphere Live Firestore</span>
          </div>
        </div>

        <nav className="admin-nav">
          <button
            type="button"
            className={`admin-nav-item ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <LayoutDashboard size={18} /> Dashboard
          </button>
          <button
            type="button"
            className={`admin-nav-item ${activeTab === 'products' ? 'active' : ''}`}
            onClick={() => setActiveTab('products')}
          >
            <Package size={18} /> Products ({products.length})
          </button>
          <button
            type="button"
            className={`admin-nav-item ${activeTab === 'categories' ? 'active' : ''}`}
            onClick={() => setActiveTab('categories')}
          >
            <Layers size={18} /> Categories ({categories.length})
          </button>
          <button
            type="button"
            className={`admin-nav-item ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            <ShoppingCart size={18} /> Orders ({ordersList.length})
          </button>
          <button
            type="button"
            className={`admin-nav-item ${activeTab === 'coupons' ? 'active' : ''}`}
            onClick={() => setActiveTab('coupons')}
          >
            <Tag size={18} /> Coupons ({couponsList.length})
          </button>
          <button
            type="button"
            className={`admin-nav-item ${activeTab === 'customers' ? 'active' : ''}`}
            onClick={() => setActiveTab('customers')}
          >
            <Users size={18} /> Members ({membershipConfig.memberCount} / {membershipConfig.maxMembers || 100})
          </button>
          <button
            type="button"
            className={`admin-nav-item ${activeTab === 'migration' ? 'active' : ''}`}
            onClick={() => setActiveTab('migration')}
          >
            <Database size={18} /> Firestore Migration
          </button>
        </nav>

        <div className="admin-sidebar__footer">
          <div className="admin-status-indicator">
            <span className="indicator-dot live" />
            <div className="status-text">
              <strong>Cloud Firestore Connected</strong>
              <span>Project: shopsphere-aae26</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Admin Content Area */}
      <main className="admin-main">
        {/* Top Header */}
        <header className="admin-topbar">
          <div>
            <h1>
              {activeTab === 'overview' && 'Executive Dashboard'}
              {activeTab === 'products' && 'Product Catalog Management'}
              {activeTab === 'categories' && 'Store Categories'}
              {activeTab === 'orders' && 'Customer Orders & Shipments'}
              {activeTab === 'coupons' && 'Promotions & Coupons'}
              {activeTab === 'customers' && 'Registered Users'}
              {activeTab === 'migration' && 'Cloud Firestore Catalog Migration'}
            </h1>
            <p>Direct live operations with Cloud Firestore and Firebase Storage</p>
          </div>

          <div className="admin-topbar__actions">
            {activeTab === 'products' && (
              <button
                type="button"
                className="btn-admin-action"
                onClick={() => setShowAddProductModal(true)}
              >
                <Plus size={16} /> Add Product
              </button>
            )}
            {activeTab === 'categories' && (
              <button
                type="button"
                className="btn-admin-action"
                onClick={() => setShowAddCategoryModal(true)}
              >
                <FolderPlus size={16} /> Add Category
              </button>
            )}
            {activeTab === 'coupons' && (
              <button
                type="button"
                className="btn-admin-action"
                onClick={() => setShowAddCouponModal(true)}
              >
                <Plus size={16} /> Create Coupon
              </button>
            )}
            {activeTab === 'migration' && (
              <button
                type="button"
                className="btn-admin-action btn-pulse"
                disabled={isMigrating}
                onClick={handleStartMigration}
              >
                <RefreshCw size={16} className={isMigrating ? 'spin-animation' : ''} />
                {isMigrating ? 'Migrating Data…' : 'Sync Catalog to Firestore'}
              </button>
            )}
          </div>
        </header>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="admin-tab-pane">
            {/* Metric Cards Grid */}
            <div className="admin-metrics-grid">
              <div className="metric-card">
                <div className="metric-card__header">
                  <span className="metric-title">Total Sales Revenue</span>
                  <div className="metric-icon revenue"><DollarSign size={20} /></div>
                </div>
                <div className="metric-value">₹{totalRevenue.toLocaleString('en-IN')}</div>
                <span className="metric-badge positive"><TrendingUp size={13} /> Active orders included</span>
              </div>

              <div className="metric-card">
                <div className="metric-card__header">
                  <span className="metric-title">Total Orders</span>
                  <div className="metric-icon orders"><ShoppingCart size={20} /></div>
                </div>
                <div className="metric-value">{totalOrdersCount}</div>
                <span className="metric-badge neutral">Live in Firestore</span>
              </div>

              <div className="metric-card">
                <div className="metric-card__header">
                  <span className="metric-title">Active Products</span>
                  <div className="metric-icon products"><Package size={20} /></div>
                </div>
                <div className="metric-value">{totalProductsCount}</div>
                <span className="metric-badge positive">Across {categories.length} Categories</span>
              </div>

              <div className="metric-card">
                <div className="metric-card__header">
                  <span className="metric-title">Low Stock Alert</span>
                  <div className="metric-icon alerts"><AlertTriangle size={20} /></div>
                </div>
                <div className="metric-value">{lowStockCount}</div>
                <span className="metric-badge warning">Less than 10 units</span>
              </div>

              <div className="metric-card">
                <div className="metric-card__header">
                  <span className="metric-title">Registered Members</span>
                  <div className="metric-icon orders"><Users size={20} /></div>
                </div>
                <div className="metric-value">{membershipConfig.memberCount} / {membershipConfig.maxMembers || 100}</div>
                <span className={`metric-badge ${membershipConfig.isFull ? 'warning' : 'positive'}`}>
                  {membershipConfig.isFull ? 'Max Limit Reached (100)' : `${membershipConfig.availableSlots} Slots Open`}
                </span>
              </div>
            </div>

            {/* Quick Actions & Migration Banner */}
            <div className="admin-migration-banner">
              <div className="banner-content">
                <div className="banner-icon"><Database size={28} /></div>
                <div>
                  <h3>Cloud Firestore Catalog Migration Tool</h3>
                  <p>
                    Populate your Cloud Firestore database with the complete 520+ product catalog,
                    hierarchical categories, and promo coupons in a single click.
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="btn-banner-action"
                onClick={() => setActiveTab('migration')}
              >
                Go to Migration Console <ArrowUpRight size={16} />
              </button>
            </div>

            {/* Recent Orders Overview */}
            <div className="admin-card">
              <div className="admin-card__header">
                <h3>Recent Customer Orders</h3>
                <button type="button" className="btn-link" onClick={() => setActiveTab('orders')}>
                  View All Orders →
                </button>
              </div>

              {ordersList.length === 0 ? (
                <p className="empty-table-msg">No customer orders placed yet.</p>
              ) : (
                <div className="table-responsive">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Date</th>
                        <th>Items</th>
                        <th>Amount</th>
                        <th>Payment</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ordersList.slice(0, 5).map((order) => (
                        <tr key={order.id}>
                          <td><strong>#{order.id}</strong></td>
                          <td>{order.shippingAddress?.fullName || order.customerEmail || 'Customer'}</td>
                          <td>{order.orderDate}</td>
                          <td>{order.items?.length || 1} items</td>
                          <td><strong>₹{Number(order.totalAmount || order.total).toLocaleString('en-IN')}</strong></td>
                          <td><span className="payment-tag">{order.paymentMethod}</span></td>
                          <td>
                            <span className={`status-pill status-${order.status?.toLowerCase()}`}>
                              {order.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: PRODUCTS */}
        {activeTab === 'products' && (
          <div className="admin-tab-pane">
            <div className="admin-filters-row">
              <div className="admin-search-box">
                <Search size={16} />
                <input
                  type="text"
                  placeholder="Search by title, brand, category, ID…"
                  value={searchProduct}
                  onChange={(e) => setSearchProduct(e.target.value)}
                />
              </div>
              <div className="catalog-count-badge">
                Showing {filteredProducts.length} of {products.length} items
              </div>
            </div>

            <div className="admin-card">
              <div className="table-responsive">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Image</th>
                      <th>Product Title</th>
                      <th>Brand</th>
                      <th>Category</th>
                      <th>Price (₹)</th>
                      <th>Stock</th>
                      <th>Rating</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.slice(0, 50).map((prod) => (
                      <tr key={prod.id}>
                        <td>
                          <img
                            src={prod.image || prod.imageUrl}
                            alt={prod.title || prod.name}
                            className="table-thumbnail"
                            onError={(e) => {
                              e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100&auto=format&fit=crop&q=60';
                            }}
                          />
                        </td>
                        <td>
                          <strong className="table-prod-name">{prod.title || prod.name}</strong>
                          <span className="table-sub-id">ID: {prod.id}</span>
                        </td>
                        <td>{prod.brand || 'ShopSphere'}</td>
                        <td><span className="category-pill">{prod.category}</span></td>
                        <td><strong>₹{Number(prod.price).toLocaleString('en-IN')}</strong></td>
                        <td>
                          <span className={`stock-badge ${Number(prod.stock) < 10 ? 'low' : 'ok'}`}>
                            {prod.stock} in stock
                          </span>
                        </td>
                        <td>★ {Number(prod.rating || 4.5).toFixed(1)}</td>
                        <td>
                          <div className="table-actions">
                            <button
                              type="button"
                              className="btn-icon edit"
                              title="Edit product"
                              onClick={() => setEditingProduct(prod)}
                            >
                              <Edit2 size={15} />
                            </button>
                            <button
                              type="button"
                              className="btn-icon delete"
                              title="Delete product"
                              onClick={() => setDeletingProductId(prod.id)}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: CATEGORIES */}
        {activeTab === 'categories' && (
          <div className="admin-tab-pane">
            <div className="admin-card">
              <div className="admin-card__header">
                <h3>All Store Categories ({categoriesList.length || categories.length})</h3>
                <button
                  type="button"
                  className="btn-admin-action"
                  onClick={() => setShowAddCategoryModal(true)}
                >
                  <FolderPlus size={16} /> Add Category
                </button>
              </div>

              <div className="table-responsive">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Category Name</th>
                      <th>Slug / ID</th>
                      <th>Products Count</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(categoriesList.length > 0 ? categoriesList : categories.map(c => ({ id: c, name: c }))).map((cat) => {
                      const count = products.filter((p) => p.category === cat.name).length;
                      return (
                        <tr key={cat.id || cat.name}>
                          <td><strong>{cat.name}</strong></td>
                          <td><code>{cat.id || cat.name.toLowerCase().replace(/\s+/g, '-')}</code></td>
                          <td><span className="category-pill">{count} items</span></td>
                          <td>
                            <div className="table-actions">
                              <Link to={`/category/${encodeURIComponent(cat.name)}`} className="btn-icon view" title="View Storefront">
                                <ArrowUpRight size={15} />
                              </Link>
                              <button
                                type="button"
                                className="btn-icon delete"
                                title="Delete category"
                                onClick={() => setDeletingCategoryId(cat.id || cat.name)}
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: ORDERS */}
        {activeTab === 'orders' && (
          <div className="admin-tab-pane">
            <div className="admin-card">
              <div className="admin-card__header">
                <h3>Live Customer Orders ({ordersList.length})</h3>
              </div>

              {ordersList.length === 0 ? (
                <p className="empty-table-msg">No customer orders recorded yet.</p>
              ) : (
                <div className="table-responsive">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Customer Details</th>
                        <th>Order Date</th>
                        <th>Items</th>
                        <th>Total Amount</th>
                        <th>Status</th>
                        <th>Change Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ordersList.map((order) => (
                        <tr key={order.id}>
                          <td><strong>#{order.id}</strong></td>
                          <td>
                            <div className="customer-info-cell">
                              <strong>{order.shippingAddress?.fullName || 'Customer'}</strong>
                              <span>{order.customerEmail}</span>
                              <span>{order.shippingAddress?.phone}</span>
                            </div>
                          </td>
                          <td>{order.orderDate}</td>
                          <td>
                            {order.items?.map((item, idx) => (
                              <div key={idx} className="order-item-chip">
                                {item.quantity}x {item.productName || item.name}
                              </div>
                            ))}
                          </td>
                          <td><strong>₹{Number(order.totalAmount || order.total || 0).toLocaleString('en-IN')}</strong></td>
                          <td>
                            <span className={`status-pill status-${order.status?.toLowerCase()}`}>
                              {order.status}
                            </span>
                          </td>
                          <td>
                            <select
                              value={order.status}
                              onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                              className="order-status-select"
                            >
                              <option value="CONFIRMED">CONFIRMED</option>
                              <option value="PROCESSING">PROCESSING</option>
                              <option value="SHIPPED">SHIPPED</option>
                              <option value="DELIVERED">DELIVERED</option>
                              <option value="CANCELLED">CANCELLED</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: COUPONS */}
        {activeTab === 'coupons' && (
          <div className="admin-tab-pane">
            <div className="admin-card">
              <div className="admin-card__header">
                <h3>Promotional Coupons ({couponsList.length})</h3>
                <button
                  type="button"
                  className="btn-admin-action"
                  onClick={() => setShowAddCouponModal(true)}
                >
                  <Plus size={16} /> Create Coupon
                </button>
              </div>

              <div className="table-responsive">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Coupon Code</th>
                      <th>Discount (%)</th>
                      <th>Min Order Amount (₹)</th>
                      <th>Status</th>
                      <th>Toggle</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {couponsList.map((c) => (
                      <tr key={c.id || c.code}>
                        <td><strong className="coupon-code-tag">{c.code}</strong></td>
                        <td>{c.discountPercentage || c.discount}%</td>
                        <td>₹{Number(c.minimumOrderAmount || 0).toLocaleString('en-IN')}</td>
                        <td>
                          <span className={`status-pill ${c.active ? 'status-delivered' : 'status-cancelled'}`}>
                            {c.active ? 'Active' : 'Disabled'}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn-toggle-switch"
                            onClick={() => handleToggleCoupon(c)}
                          >
                            {c.active ? 'Disable' : 'Enable'}
                          </button>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn-icon delete"
                            title="Delete coupon"
                            onClick={() => setDeletingCouponId(c.id || c.code)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: CUSTOMERS / MEMBERS */}
        {activeTab === 'customers' && (
          <div className="admin-tab-pane">
            {/* Membership Limit Control & Capacity Card */}
            <div className="admin-membership-overview">
              <div className="membership-stat-panel">
                <div className="membership-stat-panel__top">
                  <div>
                    <span className="membership-stat-title">Registration Capacity Limit</span>
                    <div className="membership-stat-number">
                      {membershipConfig.memberCount} <span style={{ fontSize: '1.2rem', color: '#64748b' }}>/ {membershipConfig.maxMembers || 100}</span>
                    </div>
                  </div>
                  <span className={`membership-status-badge ${membershipConfig.isFull ? 'full' : 'ok'}`}>
                    {membershipConfig.isFull ? '● Maximum Limit Reached (100/100)' : `● Active (${membershipConfig.availableSlots} slots open)`}
                  </span>
                </div>

                <div className="membership-bar-container">
                  <div className="membership-bar-track">
                    <div
                      className={`membership-bar-fill ${membershipConfig.isFull ? 'full' : ''}`}
                      style={{
                        width: `${Math.min(100, Math.round(((membershipConfig.memberCount || 0) / (membershipConfig.maxMembers || 100)) * 100))}%`
                      }}
                    />
                  </div>
                  <div className="membership-bar-labels">
                    <span>{Math.round(((membershipConfig.memberCount || 0) / (membershipConfig.maxMembers || 100)) * 100)}% Capacity Utilized</span>
                    <span>Hard Limit: {membershipConfig.maxMembers || 100} Members</span>
                  </div>
                </div>
              </div>

              <div className="membership-controls-card">
                <div>
                  <h4>Atomic Counter Synchronization</h4>
                  <p>Recalculate and reconcile the atomic registration counter directly from unique users in Firestore.</p>
                </div>
                <button
                  type="button"
                  className="btn-reconcile-count"
                  onClick={handleReconcileMembers}
                  disabled={isReconcilingMembers}
                >
                  <RefreshCw size={15} className={isReconcilingMembers ? 'spin-animation' : ''} />
                  {isReconcilingMembers ? 'Synchronizing…' : 'Reconcile Member Count'}
                </button>
              </div>
            </div>

            <div className="admin-card">
              <div className="admin-card__header">
                <h3>Registered User Profiles ({usersList.length || 0})</h3>
              </div>

              <div className="table-responsive">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>UID</th>
                      <th>Full Name / Display</th>
                      <th>Email Address</th>
                      <th>Auth Provider</th>
                      <th>Role</th>
                      <th>Member Since</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(usersList.length > 0
                      ? usersList
                      : [
                          {
                            uid: 'admin-demo-uid',
                            displayName: 'ShopSphere Admin',
                            email: 'admin@shopsphere.com',
                            role: 'ADMIN',
                            provider: 'password',
                            createdAt: new Date().toISOString()
                          }
                        ]
                    ).map((u) => (
                      <tr key={u.uid || u.id}>
                        <td><code>{(u.uid || u.id || '').substring(0, 14)}…</code></td>
                        <td><strong>{u.displayName || u.fullName || 'Customer'}</strong></td>
                        <td>{u.email}</td>
                        <td>
                          <span className={`member-provider-pill ${u.provider === 'google.com' ? 'google' : 'password'}`}>
                            {u.provider === 'google.com' ? 'Google' : 'Email/Password'}
                          </span>
                        </td>
                        <td>
                          <span className={`role-pill ${u.role === 'ADMIN' ? 'role-admin' : 'role-user'}`}>
                            {u.role}
                          </span>
                        </td>
                        <td>
                          <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                            {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'Active'}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn-table-action btn-delete"
                            title="Delete Member & Free Up Registration Slot"
                            onClick={() => setDeletingUserId(u.uid || u.id)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: FIRESTORE MIGRATION */}
        {activeTab === 'migration' && (
          <div className="admin-tab-pane">
            <div className="admin-card">
              <div className="migration-hero-block">
                <Database size={48} className="migration-hero-icon" />
                <h2>Migrate ShopSphere Catalog to Cloud Firestore</h2>
                <p>
                  This utility writes all <strong>524 products</strong>, <strong>11 categories</strong>, and{' '}
                  <strong>promo discount coupons</strong> from static files into your live Google Cloud Firestore
                  database.
                </p>

                {migrationProgress && (
                  <div className="migration-progress-card">
                    <div className="progress-header">
                      <span>
                        Stage: <strong>{migrationProgress.stage?.toUpperCase()}</strong> ({migrationProgress.processed} / {migrationProgress.total})
                      </span>
                      <strong>{migrationProgress.percent}%</strong>
                    </div>
                    <div className="progress-bar-wrap">
                      <div className="progress-bar-fill" style={{ width: `${migrationProgress.percent}%` }} />
                    </div>
                    <p className="progress-sub">Processing: {migrationProgress.currentName}</p>
                  </div>
                )}

                <div className="migration-stats-grid">
                  <div className="mig-stat-box">
                    <span>Products to Sync</span>
                    <strong>524</strong>
                  </div>
                  <div className="mig-stat-box">
                    <span>Categories to Sync</span>
                    <strong>11</strong>
                  </div>
                  <div className="mig-stat-box">
                    <span>Target Firestore</span>
                    <strong>shopsphere-aae26</strong>
                  </div>
                  <div className="mig-stat-box">
                    <span>Write Batch Mode</span>
                    <strong>High Speed (350/batch)</strong>
                  </div>
                </div>

                <div className="migration-actions-row">
                  <button
                    type="button"
                    className="btn-start-migration"
                    disabled={isMigrating}
                    onClick={handleStartMigration}
                  >
                    <RefreshCw size={18} className={isMigrating ? 'spin-animation' : ''} />
                    {isMigrating ? 'Writing to Firestore in Progress…' : 'Start Full Catalog Migration to Firestore'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Modal: Add Product */}
      {showAddProductModal && (
        <div className="modal-backdrop">
          <div className="modal-content modal-lg">
            <div className="modal-header">
              <h3>Add New Product to Firestore</h3>
              <button type="button" className="modal-close-btn" onClick={() => setShowAddProductModal(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreateProduct}>
              <div className="modal-form-grid">
                <label className="span-2">
                  Product Title *
                  <input
                    type="text"
                    required
                    placeholder="e.g. Apple MacBook Pro M3 Max"
                    value={productForm.title}
                    onChange={(e) => setProductForm({ ...productForm, title: e.target.value })}
                  />
                </label>

                <label>
                  Brand Name
                  <input
                    type="text"
                    placeholder="e.g. Apple, Sony, Nike"
                    value={productForm.brand}
                    onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })}
                  />
                </label>

                <label>
                  SKU (Unique Stock Keeping Unit)
                  <input
                    type="text"
                    placeholder="e.g. SKU-APP-M3MAX"
                    value={productForm.sku}
                    onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
                  />
                </label>

                <label>
                  Category
                  <select
                    value={productForm.category}
                    onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </label>

                <label>
                  Price in INR (₹) *
                  <input
                    type="number"
                    required
                    placeholder="24999"
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                  />
                </label>

                <label>
                  Original Price / MRP (₹)
                  <input
                    type="number"
                    placeholder="29999"
                    value={productForm.originalPrice}
                    onChange={(e) => setProductForm({ ...productForm, originalPrice: e.target.value })}
                  />
                </label>

                <label>
                  Stock Units Available *
                  <input
                    type="number"
                    required
                    placeholder="50"
                    value={productForm.stock}
                    onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                  />
                </label>

                <label>
                  Badge (Optional)
                  <input
                    type="text"
                    placeholder="e.g. Mega Deal, Best Seller, New"
                    value={productForm.badge}
                    onChange={(e) => setProductForm({ ...productForm, badge: e.target.value })}
                  />
                </label>

                <label className="span-2">
                  Image URL (Or upload image file below)
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/..."
                    value={productForm.image}
                    onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                  />
                </label>

                <label className="span-2">
                  Upload Image File (Firebase Storage)
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setProductImageFile(e.target.files?.[0] || null)}
                  />
                </label>

                <label className="span-2">
                  Product Description
                  <textarea
                    rows={3}
                    placeholder="Detailed specifications, features, warranty..."
                    value={productForm.description}
                    onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  />
                </label>
              </div>

              {/* Real-time Duplicate / Similar Product Prevention Alert */}
              {(addProductValidation.isDuplicate || addProductValidation.isSimilar) && (
                <div style={{
                  margin: '1rem 0',
                  padding: '0.85rem 1.1rem',
                  borderRadius: '10px',
                  backgroundColor: addProductValidation.isDuplicate ? '#fef2f2' : '#fffbeb',
                  border: `1px solid ${addProductValidation.isDuplicate ? '#f87171' : '#f59e0b'}`,
                  color: addProductValidation.isDuplicate ? '#991b1b' : '#92400e',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.75rem',
                  fontSize: '0.88rem',
                  lineHeight: '1.4'
                }}>
                  <AlertTriangle size={20} style={{ flexShrink: 0, marginTop: '2px', color: addProductValidation.isDuplicate ? '#dc2626' : '#d97706' }} />
                  <div>
                    <strong>{addProductValidation.isDuplicate ? 'Duplicate Product Blocked:' : 'Similar Product Warning:'}</strong>
                    <div style={{ marginTop: '0.2rem' }}>{addProductValidation.reason}</div>
                    <div style={{ marginTop: '0.35rem', fontSize: '0.8rem', opacity: 0.85 }}>
                      ShopSphere requires every product to have unique title, SKU, brand, and imagery. Modify details to make it genuinely unique.
                    </div>
                  </div>
                </div>
              )}

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowAddProductModal(false)}>
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={isSavingProduct || addProductValidation.isDuplicate || addProductValidation.isSimilar}
                  title={addProductValidation.isDuplicate || addProductValidation.isSimilar ? addProductValidation.reason : 'Save Product to Firestore'}
                >
                  {isSavingProduct ? 'Saving to Firestore…' : 'Save Unique Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Edit Product */}
      {editingProduct && (
        <div className="modal-backdrop">
          <div className="modal-content modal-lg">
            <div className="modal-header">
              <h3>Edit Product #{editingProduct.id}</h3>
              <button type="button" className="modal-close-btn" onClick={() => setEditingProduct(null)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSaveEditProduct}>
              <div className="modal-form-grid">
                <label className="span-2">
                  Product Title *
                  <input
                    type="text"
                    required
                    value={editingProduct.title || editingProduct.name}
                    onChange={(e) => setEditingProduct({ ...editingProduct, title: e.target.value, name: e.target.value })}
                  />
                </label>

                <label>
                  Brand
                  <input
                    type="text"
                    value={editingProduct.brand || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, brand: e.target.value })}
                  />
                </label>

                <label>
                  Category
                  <select
                    value={editingProduct.category}
                    onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </label>

                <label>
                  Price in INR (₹) *
                  <input
                    type="number"
                    required
                    value={editingProduct.price}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: e.target.value })}
                  />
                </label>

                <label>
                  Stock Units Available *
                  <input
                    type="number"
                    required
                    value={editingProduct.stock}
                    onChange={(e) => setEditingProduct({ ...editingProduct, stock: e.target.value })}
                  />
                </label>

                <label className="span-2">
                  Image URL
                  <input
                    type="url"
                    value={editingProduct.image || editingProduct.imageUrl}
                    onChange={(e) => setEditingProduct({ ...editingProduct, image: e.target.value, imageUrl: e.target.value })}
                  />
                </label>

                <label className="span-2">
                  Replace Image File (Firebase Storage)
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setProductImageFile(e.target.files?.[0] || null)}
                  />
                </label>

                <label className="span-2">
                  Description
                  <textarea
                    rows={3}
                    value={editingProduct.description || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  />
                </label>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setEditingProduct(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={isSavingProduct}>
                  {isSavingProduct ? 'Updating in Firestore…' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Delete Confirmation Product */}
      {deletingProductId && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <h3>Delete Product?</h3>
            <p>Are you sure you want to delete product ID <strong>#{deletingProductId}</strong> from Firestore?</p>
            <div className="modal-actions">
              <button type="button" className="btn-secondary" onClick={() => setDeletingProductId(null)}>
                Cancel
              </button>
              <button type="button" className="btn-danger" onClick={confirmDeleteProduct}>
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Add Category */}
      {showAddCategoryModal && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Create Store Category</h3>
              <button type="button" className="modal-close-btn" onClick={() => setShowAddCategoryModal(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreateCategory}>
              <div className="modal-form-grid">
                <label className="span-2">
                  Category Name *
                  <input
                    type="text"
                    required
                    placeholder="e.g. Smart Watches & Wearables"
                    value={categoryForm.name}
                    onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                  />
                </label>

                <label className="span-2">
                  Description
                  <input
                    type="text"
                    placeholder="Browse top rated wearables and trackers"
                    value={categoryForm.description}
                    onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                  />
                </label>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowAddCategoryModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Delete Category */}
      {deletingCategoryId && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <h3>Delete Category?</h3>
            <p>Are you sure you want to remove category <strong>{deletingCategoryId}</strong>?</p>
            <div className="modal-actions">
              <button type="button" className="btn-secondary" onClick={() => setDeletingCategoryId(null)}>
                Cancel
              </button>
              <button type="button" className="btn-danger" onClick={confirmDeleteCategory}>
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Add Coupon */}
      {showAddCouponModal && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Create Discount Coupon</h3>
              <button type="button" className="modal-close-btn" onClick={() => setShowAddCouponModal(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreateCoupon}>
              <div className="modal-form-grid">
                <label className="span-2">
                  Coupon Code *
                  <input
                    type="text"
                    required
                    placeholder="e.g. FLASH30"
                    value={couponForm.code}
                    onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                  />
                </label>

                <label>
                  Discount Percentage (%) *
                  <input
                    type="number"
                    required
                    placeholder="20"
                    value={couponForm.discountPercentage}
                    onChange={(e) => setCouponForm({ ...couponForm, discountPercentage: e.target.value })}
                  />
                </label>

                <label>
                  Minimum Order Amount (₹)
                  <input
                    type="number"
                    placeholder="1000"
                    value={couponForm.minimumOrderAmount}
                    onChange={(e) => setCouponForm({ ...couponForm, minimumOrderAmount: e.target.value })}
                  />
                </label>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowAddCouponModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Create Coupon
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Delete Coupon */}
      {deletingCouponId && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <h3>Delete Coupon?</h3>
            <p>Are you sure you want to delete coupon <strong>{deletingCouponId}</strong>?</p>
            <div className="modal-actions">
              <button type="button" className="btn-secondary" onClick={() => setDeletingCouponId(null)}>
                Cancel
              </button>
              <button type="button" className="btn-danger" onClick={confirmDeleteCoupon}>
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
