import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  onSnapshot,
  writeBatch,
  serverTimestamp
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, auth, handleFirestoreError } from '../firebase';
import { products as staticProducts, categories as staticCategories } from '../data/products';

const PRODUCTS_COLLECTION = 'products';
const CATEGORIES_COLLECTION = 'categories';

/**
 * Real-time subscription to products catalog from Firestore.
 * Fallback to static catalog if collection is empty.
 */
export function subscribeProducts(onSuccess, onError) {
  try {
    const q = collection(db, PRODUCTS_COLLECTION);
    return onSnapshot(
      q,
      (snapshot) => {
        if (snapshot.empty) {
          onSuccess([], true); // isFirestoreEmpty: true
        } else {
          const prods = snapshot.docs.map((docSnap) => {
            const data = docSnap.data();
            return {
              id: docSnap.id,
              ...data,
              // Normalize image and title fields for compatibility
              image: data.image || data.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60',
              imageUrl: data.imageUrl || data.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60',
              title: data.title || data.name || 'Product',
              name: data.name || data.title || 'Product',
              price: Number(data.price) || 0,
              stock: Number(data.stock ?? 10)
            };
          });
          onSuccess(prods, false);
        }
      },
      (error) => {
        handleFirestoreError(error, 'subscribe', PRODUCTS_COLLECTION);
        if (onError) onError(error);
      }
    );
  } catch (err) {
    if (onError) onError(err);
    return () => {};
  }
}

/**
 * Fetch all products once from Firestore.
 */
export async function fetchProductsFromFirestore() {
  try {
    const snapshot = await getDocs(collection(db, PRODUCTS_COLLECTION));
    if (snapshot.empty) return [];
    return snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data()
    }));
  } catch (err) {
    handleFirestoreError(err, 'get', PRODUCTS_COLLECTION);
    return [];
  }
}

/**
 * Fetch a single product by ID from Firestore (falls back to static).
 */
export async function fetchProductById(id) {
  try {
    const docRef = doc(db, PRODUCTS_COLLECTION, String(id));
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      const data = snap.data();
      return {
        id: snap.id,
        ...data,
        image: data.image || data.imageUrl,
        imageUrl: data.imageUrl || data.image,
        title: data.title || data.name,
        name: data.name || data.title
      };
    }
  } catch (err) {
    handleFirestoreError(err, 'get', `${PRODUCTS_COLLECTION}/${id}`);
  }

  // Fallback to static catalog
  return staticProducts.find((p) => String(p.id) === String(id)) || null;
}

/**
 * Upload product image to Firebase Storage and get download URL
 */
export async function uploadImageToStorage(file, folder = 'products') {
  if (!file) return null;
  const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const path = `${folder}/${Date.now()}_${cleanName}`;
  const storageRef = ref(storage, path);
  const snapshot = await uploadBytes(storageRef, file, { contentType: file.type });
  const downloadUrl = await getDownloadURL(snapshot.ref);
  return { downloadUrl, storagePath: path };
}

/**
 * Add a new product to Firestore.
 */
export async function addProductToFirestore(productData, imageFile = null) {
  try {
    let imageUrl = productData.imageUrl || productData.image;
    let storagePath = null;

    if (imageFile) {
      const uploadRes = await uploadImageToStorage(imageFile, 'products');
      if (uploadRes) {
        imageUrl = uploadRes.downloadUrl;
        storagePath = uploadRes.storagePath;
      }
    }

    const docId = productData.id ? String(productData.id) : String(Date.now());
    const docRef = doc(db, PRODUCTS_COLLECTION, docId);

    const newProd = {
      id: docId,
      name: productData.title || productData.name || 'New Product',
      title: productData.title || productData.name || 'New Product',
      brand: productData.brand || 'ShopSphere',
      category: productData.category || 'Electronics',
      categoryId: productData.category?.toLowerCase().replace(/\s+/g, '-') || 'electronics',
      price: Number(productData.price) || 0,
      originalPrice: Number(productData.originalPrice || productData.price * 1.2),
      discount: productData.originalPrice
        ? Math.round(((productData.originalPrice - productData.price) / productData.originalPrice) * 100)
        : Number(productData.discount || 15),
      rating: Number(productData.rating || 4.5),
      reviewCount: Number(productData.reviewCount || 1),
      stock: Number(productData.stock ?? 25),
      description: productData.description || 'Premium quality product with comprehensive manufacturer warranty.',
      imageUrl: imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60',
      image: imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60',
      badge: productData.badge || '',
      featured: Boolean(productData.featured),
      storagePath: storagePath || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await setDoc(docRef, newProd);
    return { success: true, product: newProd };
  } catch (err) {
    handleFirestoreError(err, 'create', PRODUCTS_COLLECTION);
    throw err;
  }
}

/**
 * Update an existing product in Firestore.
 */
export async function updateProductInFirestore(id, updateData, imageFile = null) {
  try {
    const docRef = doc(db, PRODUCTS_COLLECTION, String(id));
    const dataToSave = { ...updateData };

    if (imageFile) {
      const uploadRes = await uploadImageToStorage(imageFile, 'products');
      if (uploadRes) {
        dataToSave.imageUrl = uploadRes.downloadUrl;
        dataToSave.image = uploadRes.downloadUrl;
        dataToSave.storagePath = uploadRes.storagePath;
      }
    }

    if (dataToSave.price !== undefined) dataToSave.price = Number(dataToSave.price);
    if (dataToSave.stock !== undefined) dataToSave.stock = Number(dataToSave.stock);
    if (dataToSave.title) dataToSave.name = dataToSave.title;
    if (dataToSave.name) dataToSave.title = dataToSave.name;
    dataToSave.updatedAt = new Date().toISOString();

    await updateDoc(docRef, dataToSave);
    return { success: true };
  } catch (err) {
    handleFirestoreError(err, 'update', `${PRODUCTS_COLLECTION}/${id}`);
    throw err;
  }
}

/**
 * Delete a product from Firestore.
 */
export async function deleteProductFromFirestore(id) {
  try {
    const docRef = doc(db, PRODUCTS_COLLECTION, String(id));
    await deleteDoc(docRef);
    return { success: true };
  } catch (err) {
    handleFirestoreError(err, 'delete', `${PRODUCTS_COLLECTION}/${id}`);
    throw err;
  }
}

/**
 * High-performance migration/seed script to write existing static products (520+)
 * and categories to Firestore with live progress reporting.
 */
export async function migrateCatalogToFirestore(onProgress) {
  const totalItems = staticProducts.length + staticCategories.length;
  let processed = 0;

  try {
    // 1. Migrate Categories
    for (const catName of staticCategories) {
      const catId = catName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const catRef = doc(db, CATEGORIES_COLLECTION, catId);
      await setDoc(catRef, {
        id: catId,
        name: catName,
        description: `Explore top deals and premium selections in ${catName}.`,
        imageUrl: `https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }, { merge: true });

      processed++;
      if (onProgress) {
        onProgress({
          stage: 'categories',
          processed,
          total: totalItems,
          percent: Math.round((processed / totalItems) * 100),
          currentName: catName
        });
      }
    }

    // 2. Migrate Products in batches of 400 (Firestore max batch is 500)
    const BATCH_SIZE = 350;
    for (let i = 0; i < staticProducts.length; i += BATCH_SIZE) {
      const chunk = staticProducts.slice(i, i + BATCH_SIZE);
      const batch = writeBatch(db);

      for (const prod of chunk) {
        const prodId = String(prod.id);
        const prodRef = doc(db, PRODUCTS_COLLECTION, prodId);
        const sanitizedProd = {
          id: prodId,
          name: prod.title || prod.name || 'Product',
          title: prod.title || prod.name || 'Product',
          brand: prod.brand || 'ShopSphere',
          category: prod.category || 'General',
          categoryId: prod.category?.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'general',
          price: Number(prod.price) || 0,
          originalPrice: Number(prod.originalPrice || prod.price),
          discount: Number(prod.discount || 0),
          rating: Number(prod.rating || 4.5),
          reviewCount: Number(prod.reviewCount || 10),
          stock: Number(prod.stock ?? 25),
          description: prod.description || 'High performance genuine product.',
          imageUrl: prod.imageUrl || prod.image || '',
          image: prod.image || prod.imageUrl || '',
          badge: prod.badge || '',
          featured: Boolean(prod.featured),
          createdAt: prod.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };

        batch.set(prodRef, sanitizedProd, { merge: true });
        processed++;
      }

      await batch.commit();

      if (onProgress) {
        onProgress({
          stage: 'products',
          processed,
          total: totalItems,
          percent: Math.round((processed / totalItems) * 100),
          currentName: chunk[chunk.length - 1]?.title || 'Products'
        });
      }
    }

    return {
      success: true,
      totalImported: staticProducts.length,
      categoriesImported: staticCategories.length
    };
  } catch (error) {
    handleFirestoreError(error, 'migrate', PRODUCTS_COLLECTION);
    throw error;
  }
}
