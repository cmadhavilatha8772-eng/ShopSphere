# ShopSphere

ShopSphere is a frontend-only React e-commerce experience built with Vite. It includes a local product catalog, real local product images, search, category filtering, product details, cart, wishlist, demo authentication, checkout, and order history.

## Run locally

```bash
cd frontend
npm install
npm start
```

Open `http://localhost:5173/Amazon/`.

The app does not require Java, Maven, Spring Boot, a database, or an API server. Product data and demo account data are stored in the frontend and browser `localStorage`.

## Production build

```bash
cd frontend
npm run build
npm run preview
```

The Vite base path is `/Amazon/` locally and automatically changes to `/ShopSphere/` in GitHub Actions.

## GitHub Pages

Pushes to `main` build the frontend and publish `frontend/dist` to the `gh-pages` branch through [deploy-pages.yml](.github/workflows/deploy-pages.yml).

After the first workflow run, set GitHub repository **Settings > Pages** to **Deploy from a branch**, select `gh-pages`, and choose `/(root)`.

## Structure

```text
frontend/
├── public/assets/products/  local product images
└── src/
    ├── data/products.js     local catalog
    ├── components/          navigation and product UI
    ├── context/             local cart and demo auth state
    └── pages/               catalog, detail, account, and checkout views
```
