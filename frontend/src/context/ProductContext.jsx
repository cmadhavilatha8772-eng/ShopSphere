import { createContext, useContext, useState, useEffect } from 'react';
import {
  subscribeProducts,
  fetchProductById,
  addProductToFirestore,
  updateProductInFirestore,
  deleteProductFromFirestore,
  migrateCatalogToFirestore
} from '../services/productService';
import {
  subscribeCategories,
  addCategoryToFirestore,
  deleteCategoryFromFirestore
} from '../services/categoryService';
import { products as staticProducts, categories as staticCategories } from '../data/products';

const ProductContext = createContext(null);

export function ProductProvider({ children }) {
  const [firestoreProducts, setFirestoreProducts] = useState([]);
  const [firestoreCategories, setFirestoreCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFirestoreEmpty, setIsFirestoreEmpty] = useState(false);
  const [migrationStatus, setMigrationStatus] = useState(null); // { migrating: bool, progress: 0, count: 0, total: 0 }

  useEffect(() => {
    // 1. Subscribe to Products
    const unsubProducts = subscribeProducts(
      (prods, empty) => {
        setIsFirestoreEmpty(empty);
        if (!empty && prods.length > 0) {
          setFirestoreProducts(prods);
        } else {
          // If Firestore is empty, use static dataset so the user has full catalog immediately
          setFirestoreProducts(staticProducts);
        }
        setLoading(false);
      },
      (err) => {
        console.warn('Firestore products subscription fallback to static:', err);
        setFirestoreProducts(staticProducts);
        setLoading(false);
      }
    );

    // 2. Subscribe to Categories
    const unsubCategories = subscribeCategories(
      (cats, empty) => {
        if (!empty && cats.length > 0) {
          setFirestoreCategories(cats.map(c => c.name || c));
        } else {
          setFirestoreCategories(staticCategories);
        }
      },
      (err) => {
        console.warn('Firestore categories subscription fallback to static:', err);
        setFirestoreCategories(staticCategories);
      }
    );

    return () => {
      unsubProducts();
      unsubCategories();
    };
  }, []);

  const activeProducts = firestoreProducts.length > 0 ? firestoreProducts : staticProducts;
  const activeCategories = firestoreCategories.length > 0 ? firestoreCategories : staticCategories;

  const getProduct = (id) => {
    return activeProducts.find((p) => String(p.id) === String(id)) || null;
  };

  const searchProducts = (query) => {
    const term = (query || '').trim().toLowerCase();
    if (!term) return activeProducts;
    return activeProducts.filter((product) => {
      const title = product.title || product.name || '';
      const brand = product.brand || '';
      const category = product.category || '';
      const desc = product.description || '';
      return (
        title.toLowerCase().includes(term) ||
        brand.toLowerCase().includes(term) ||
        category.toLowerCase().includes(term) ||
        desc.toLowerCase().includes(term)
      );
    });
  };

  const addProduct = async (productData, imageFile = null) => {
    const res = await addProductToFirestore(productData, imageFile);
    return res;
  };

  const updateProduct = async (id, updateData, imageFile = null) => {
    const res = await updateProductInFirestore(id, updateData, imageFile);
    return res;
  };

  const deleteProduct = async (id) => {
    const res = await deleteProductFromFirestore(id);
    return res;
  };

  const addCategory = async (categoryData) => {
    const res = await addCategoryToFirestore(categoryData);
    return res;
  };

  const deleteCategory = async (id) => {
    const res = await deleteCategoryFromFirestore(id);
    return res;
  };

  const runMigration = async (onProgressCallback) => {
    setMigrationStatus({ migrating: true, percent: 0, processed: 0, total: staticProducts.length });
    try {
      const result = await migrateCatalogToFirestore((progress) => {
        setMigrationStatus({
          migrating: true,
          percent: progress.percent,
          processed: progress.processed,
          total: progress.total,
          stage: progress.stage,
          currentName: progress.currentName
        });
        if (onProgressCallback) onProgressCallback(progress);
      });
      setMigrationStatus({ migrating: false, completed: true, total: result.totalImported });
      setIsFirestoreEmpty(false);
      return result;
    } catch (err) {
      setMigrationStatus({ migrating: false, error: err.message });
      throw err;
    }
  };

  return (
    <ProductContext.Provider
      value={{
        products: activeProducts,
        categories: activeCategories,
        loading,
        isFirestoreEmpty,
        isFirestoreLive: !isFirestoreEmpty && firestoreProducts.length > 0,
        migrationStatus,
        getProduct,
        searchProducts,
        addProduct,
        updateProduct,
        deleteProduct,
        addCategory,
        deleteCategory,
        runMigration
      }}
    >
      {children}
    </ProductContext.Provider>
  );
}

export function useProducts() {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error('useProducts must be used within a ProductProvider');
  }
  return context;
}
