# ShopSphere – Online Shopping

ShopSphere is a modern online shopping platform where users can browse products, search categories, manage their cart and wishlist, and place orders.

## Features

- **Storefront & Catalog**: 500+ unique, curated products across multiple categories (Electronics, Fashion, Home & Kitchen, Groceries, Beauty, Sports).
- **Cart & Wishlist**: Real-time persistent cart and wishlist syncing.
- **Firebase Authentication & Firestore**: Secure user profiles, admin product management with duplicate/similarity prevention, and live order tracking.
- **Responsive PWA & Mobile Ready**: Fast Vite React client with PWA manifest and Android Capacitor integration (`com.shopsphere.app`).

## Development

```bash
npm install
npm run dev
```

The dev server runs at `http://localhost:3000`.

## Production Build & Firebase Deployment

```bash
# 1. Build the production web bundle
npm run build

# 2. Deploy to Firebase Hosting & Firestore rules
firebase deploy --only hosting,firestore:rules
```

## Structure

```text
├── frontend/
│   ├── public/              assets and manifest.json
│   ├── src/
│   │   ├── components/      storefront UI, headers, modals
│   │   ├── context/         auth, cart, wishlist, products state
│   │   ├── pages/           Home, Catalog, ProductDetail, Cart, Admin
│   │   └── services/        Firebase Firestore and auth services
├── firestore.rules          Firestore security rules
├── firebase.json            Firebase Hosting & services configuration
└── capacitor.config.json    Android Capacitor configuration
```

