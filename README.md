# ShopSphere — Full-Stack E-Commerce Marketplace

A full-stack e-commerce marketplace project inspired by the layout and shopping
flow of large online marketplaces (search + category navigation, product
grid, product detail, cart, and account auth) — built from scratch as a
portfolio project with an original visual identity, brand, and codebase.

**Not affiliated with Amazon or any other retailer.** All copy, images
(sourced from Unsplash), and design tokens are original or freely licensed.

## Stack

**Backend** — Java 17, Spring Boot 3.3, Spring Security (JWT), Spring Data
JPA, H2 (dev) / MySQL (prod profile), Maven.

**Frontend** — React 18, Vite, React Router, Axios, plain CSS with a
token-based design system (no UI framework).

## Features

- Product catalog with categories, search, and pagination (`/api/products`)
- Product detail pages with pricing, ratings, and stock
- JWT-based registration/login (`/api/auth/register`, `/api/auth/login`)
- Authenticated cart: add / update quantity / remove (`/api/cart`)
- Auto-seeded demo catalog (15 products across 5 categories) — no manual
  data entry needed to try it out
- Responsive layout, keyboard-focus visible, reduced-motion respected

## Project structure

```
shopsphere/
├── backend/    Spring Boot REST API
│   └── src/main/java/com/shopsphere/
│       ├── model/        JPA entities (Product, Category, User, CartItem)
│       ├── repository/   Spring Data repositories
│       ├── service/      Business logic
│       ├── controller/   REST endpoints
│       ├── security/     JWT filter + service
│       ├── dto/          Request/response payloads
│       └── config/       Security config, CORS, data seeder
└── frontend/   React + Vite SPA
    └── src/
        ├── api/          Axios client + endpoint wrappers
        ├── context/       Auth and Cart React contexts
        ├── components/   Navbar, CategoryBar, ProductCard, Footer, etc.
        └── pages/        Home, ProductDetail, Category, Search, Cart, Login, Register
```

## Running locally

### Backend

```bash
cd backend
mvn spring-boot:run
```

(Requires Maven 3.9+ and JDK 17+ installed locally.)

Runs on `http://localhost:8080`. Uses an in-memory H2 database by default —
seeded automatically on startup, no setup required. H2 console available at
`/h2-console` (JDBC URL: `jdbc:h2:mem:shopsphere`).

To use MySQL instead, set `DB_USERNAME` / `DB_PASSWORD` and run:

```bash
mvn spring-boot:run -Dspring-boot.run.profiles=mysql
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Runs on `http://localhost:5173` and proxies `/api` requests to the backend
on port 8080 (see `vite.config.js`).

## API overview

| Method | Endpoint                  | Auth | Description                    |
|--------|---------------------------|------|---------------------------------|
| GET    | `/api/products`           | No   | List products (supports `category`, `q`, pagination) |
| GET    | `/api/products/{id}`      | No   | Get one product                |
| GET    | `/api/categories`         | No   | List categories                |
| POST   | `/api/auth/register`      | No   | Create account, returns JWT     |
| POST   | `/api/auth/login`         | No   | Login, returns JWT              |
| GET    | `/api/cart`               | Yes  | Get current user's cart         |
| POST   | `/api/cart`               | Yes  | Add item to cart                |
| PUT    | `/api/cart/{productId}`   | Yes  | Update item quantity             |
| DELETE | `/api/cart/{productId}`   | Yes  | Remove item from cart            |

## Roadmap ideas

- Order placement and order history
- Product reviews
- Admin/seller dashboard for managing inventory
- Payment gateway integration (Razorpay/Stripe sandbox)

## License

MIT — feel free to fork and build on this for your own learning.
