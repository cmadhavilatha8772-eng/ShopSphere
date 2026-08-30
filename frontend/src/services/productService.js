import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  writeBatch
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, handleFirestoreError } from '../firebase';
import { products as staticProducts, categories as staticCategories } from '../data/products';

const PRODUCTS_COLLECTION = 'products';
const CATEGORIES_COLLECTION = 'categories';

/**
 * Normalizes a string for accurate similarity and duplicate comparison
 */
export function normalizeString(str) {
  if (!str) return '';
  return String(str)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ');
}

/**
 * Computes token-level Jaccard similarity between two strings
 */
export function computeTokenSimilarity(str1, str2) {
  const norm1 = normalizeString(str1);
  const norm2 = normalizeString(str2);
  if (!norm1 || !norm2) return 0;
  if (norm1 === norm2) return 1.0;

  const set1 = new Set(norm1.split(' '));
  const set2 = new Set(norm2.split(' '));

  const intersection = new Set([...set1].filter(x => set2.has(x)));
  const union = new Set([...set1, ...set2]);

  return intersection.size / union.size;
}

/**
 * Checks if a candidate product is a duplicate or substantially similar to an existing product in the catalog.
 * Validates against:
 * 1. Product ID
 * 2. SKU
 * 3. Product Name / Title (Exact or Token similarity >= 0.85)
 * 4. Product Image URL (within same category or brand)
 * 5. Brand + Category + Name similarity
 */
export function checkProductDuplicateOrSimilar(candidate, catalog = []) {
  if (!candidate || !Array.isArray(catalog) || catalog.length === 0) {
    return { isDuplicate: false, isSimilar: false, reason: null, matchedProduct: null };
  }

  const candId = candidate.id ? String(candidate.id).trim() : null;
  const candSku = candidate.sku ? normalizeString(candidate.sku) : null;
  const candTitle = candidate.title || candidate.name || '';
  const candNormTitle = normalizeString(candTitle);
  const candBrand = normalizeString(candidate.brand || '');
  const candCategory = normalizeString(candidate.category || '');
  const candImage = (candidate.image || candidate.imageUrl || '').trim().split('?')[0];

  for (const existing of catalog) {
    // 1. Check Product ID
    if (candId && String(existing.id).trim() === candId) {
      return {
        isDuplicate: true,
        isSimilar: false,
        reason: `Product with exact ID "${candId}" already exists.`,
        matchedProduct: existing
      };
    }

    // 2. Check SKU
    if (candSku && existing.sku && normalizeString(existing.sku) === candSku) {
      return {
        isDuplicate: true,
        isSimilar: false,
        reason: `Product with SKU "${candidate.sku}" already exists (${existing.title || existing.name}).`,
        matchedProduct: existing
      };
    }

    const existTitle = existing.title || existing.name || '';
    const existNormTitle = normalizeString(existTitle);
    const existBrand = normalizeString(existing.brand || '');
    const existCategory = normalizeString(existing.category || '');
    const existImage = (existing.image || existing.imageUrl || '').trim().split('?')[0];

    // 3. Check Exact or Near-Identical Name
    if (candNormTitle && existNormTitle) {
      if (candNormTitle === existNormTitle) {
        return {
          isDuplicate: true,
          isSimilar: false,
          reason: `A product named "${existTitle}" already exists in the catalog.`,
          matchedProduct: existing
        };
      }

      const similarity = computeTokenSimilarity(candTitle, existTitle);
      if (similarity >= 0.85) {
        return {
          isDuplicate: false,
          isSimilar: true,
          reason: `Product is substantially similar to "${existTitle}" (${Math.round(similarity * 100)}% name match).`,
          matchedProduct: existing
        };
      }

      // 4. Same Brand + Category + High Name Overlap (>= 0.70)
      if (candBrand && existBrand && candBrand === existBrand && candCategory === existCategory && similarity >= 0.70) {
        return {
          isDuplicate: false,
          isSimilar: true,
          reason: `A substantially similar product from brand "${existing.brand}" already exists in ${existing.category}: "${existTitle}".`,
          matchedProduct: existing
        };
      }
    }

    // 5. Check Duplicate Image URL under same Category/Brand
    if (candImage && existImage && candImage === existImage && (candCategory === existCategory || candBrand === existBrand)) {
      return {
        isDuplicate: false,
        isSimilar: true,
        reason: `Product image is already used by "${existTitle}" in the same category.`,
        matchedProduct: existing
      };
    }
  }

  return { isDuplicate: false, isSimilar: false, reason: null, matchedProduct: null };
}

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
 * Add a new product to Firestore with rigorous duplicate and similarity prevention.
 */
export async function addProductToFirestore(productData, imageFile = null, currentCatalog = []) {
  try {
    // 1. Fetch current catalog snapshot if not provided to perform live duplicate checks
    let catalogToCheck = currentCatalog;
    if (!catalogToCheck || catalogToCheck.length === 0) {
      catalogToCheck = await fetchProductsFromFirestore();
      if (catalogToCheck.length === 0) {
        catalogToCheck = staticProducts;
      }
    }

    // 2. Perform strict duplicate & similarity validation
    const validation = checkProductDuplicateOrSimilar(productData, catalogToCheck);
    if (validation.isDuplicate) {
      throw new Error(`Duplicate Product Blocked: ${validation.reason}`);
    }
    if (validation.isSimilar) {
      throw new Error(`Similar Product Blocked: ${validation.reason}`);
    }

    let imageUrl = productData.imageUrl || productData.image;
    let storagePath = null;

    if (imageFile) {
      const uploadRes = await uploadImageToStorage(imageFile, 'products');
      if (uploadRes) {
        imageUrl = uploadRes.downloadUrl;
        storagePath = uploadRes.storagePath;
      }
    }

    const docId = productData.id ? String(productData.id).trim() : String(Date.now());
    const docRef = doc(db, PRODUCTS_COLLECTION, docId);

    const generatedSku = productData.sku || `SKU-${(productData.brand || 'SS').substring(0, 3).toUpperCase()}-${docId.slice(-4)}`;

    const newProd = {
      id: docId,
      sku: generatedSku,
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
 * High-performance migration/seed script to write unique catalog products
 * and categories to Firestore with zero duplicate or redundant entries.
 */
export async function migrateCatalogToFirestore(onProgress) {
  // 1. Deduplicate static products by unique ID, SKU, and normalized title
  const seenIds = new Set();
  const seenTitles = new Set();
  const uniqueProducts = [];

  for (const prod of staticProducts) {
    const pId = String(prod.id).trim();
    const pTitle = normalizeString(prod.title || prod.name || '');

    if (!pId || seenIds.has(pId)) continue;
    if (pTitle && seenTitles.has(pTitle)) continue;

    seenIds.add(pId);
    if (pTitle) seenTitles.add(pTitle);
    uniqueProducts.push(prod);
  }

  const totalItems = uniqueProducts.length + staticCategories.length;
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

    // 2. Migrate Unique Products in batches of 350
    const BATCH_SIZE = 350;
    for (let i = 0; i < uniqueProducts.length; i += BATCH_SIZE) {
      const chunk = uniqueProducts.slice(i, i + BATCH_SIZE);
      const batch = writeBatch(db);

      for (const prod of chunk) {
        const prodId = String(prod.id).trim();
        const prodRef = doc(db, PRODUCTS_COLLECTION, prodId);
        const sku = prod.sku || `SKU-${(prod.brand || 'SS').substring(0, 3).toUpperCase()}-${prodId.slice(-4)}`;

        const sanitizedProd = {
          id: prodId,
          sku,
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
      totalImported: uniqueProducts.length,
      categoriesImported: staticCategories.length
    };
  } catch (error) {
    handleFirestoreError(error, 'migrate', PRODUCTS_COLLECTION);
    throw error;
  }
}

