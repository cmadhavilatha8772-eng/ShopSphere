-- ===============================================
-- ShopSphere MySQL Database Schema & Initial Data
-- Database: shopsphere
-- ===============================================

CREATE DATABASE IF NOT EXISTS shopsphere CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE shopsphere;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(30),
    role VARCHAR(20) NOT NULL DEFAULT 'USER',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_email (email),
    INDEX idx_user_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Categories Table
CREATE TABLE IF NOT EXISTS categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    image_url VARCHAR(1000),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_category_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Products Table
CREATE TABLE IF NOT EXISTS products (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    original_price DECIMAL(10,2) NOT NULL,
    discount INT DEFAULT 0,
    brand VARCHAR(100),
    stock INT NOT NULL DEFAULT 0,
    rating DECIMAL(3,2) DEFAULT 0.00,
    review_count INT DEFAULT 0,
    image_url VARCHAR(1000),
    category_id BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
    INDEX idx_product_category (category_id),
    INDEX idx_product_name (name),
    INDEX idx_product_price (price)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Cart Items Table
CREATE TABLE IF NOT EXISTS cart_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_user_product_cart (user_id, product_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    INDEX idx_cart_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. Wishlist Table
CREATE TABLE IF NOT EXISTS wishlist (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_user_product_wishlist (user_id, product_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    INDEX idx_wishlist_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 6. Orders Table
CREATE TABLE IF NOT EXISTS orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    payment_method VARCHAR(50) DEFAULT 'Cash on Delivery',
    shipping_name VARCHAR(150) NOT NULL,
    shipping_phone VARCHAR(30) NOT NULL,
    shipping_address TEXT NOT NULL,
    shipping_city VARCHAR(100) NOT NULL,
    shipping_state VARCHAR(100) NOT NULL,
    shipping_pincode VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_order_user (user_id),
    INDEX idx_order_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 7. Order Items Table
CREATE TABLE IF NOT EXISTS order_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL,
    product_id BIGINT,
    product_name VARCHAR(255) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    subtotal DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL,
    INDEX idx_order_item_order (order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 8. Reviews Table
CREATE TABLE IF NOT EXISTS reviews (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    INDEX idx_review_product (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 9. Coupons Table
CREATE TABLE IF NOT EXISTS coupons (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    discount_percentage INT NOT NULL CHECK (discount_percentage BETWEEN 1 AND 100),
    minimum_order_amount DECIMAL(10,2) DEFAULT 0.00,
    expiry_date VARCHAR(50),
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_coupon_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ===============================================
-- Initial Seed Data
-- ===============================================

-- Admin & Test User (Password: Admin@123 / User@123 encrypted with BCrypt)
INSERT INTO users (name, email, password, phone, role)
VALUES 
('ShopSphere Admin', 'admin@shopsphere.com', '$2a$10$7R4d.oH55x0vL0t0x0F0AeN/8eX4yF2.s3GzJjCkqKkR00yH7qj0e', '+15550001111', 'ADMIN'),
('Demo Customer', 'user@shopsphere.com', '$2a$10$7R4d.oH55x0vL0t0x0F0AeN/8eX4yF2.s3GzJjCkqKkR00yH7qj0e', '+15550002222', 'USER')
ON DUPLICATE KEY UPDATE name=name;

-- Categories
INSERT INTO categories (name, description, image_url) VALUES
('Men\'s Fashion', 'Tailored shirts, rugged jackets, and everyday menswear essentials.', 'assets/products/shirt.jpg'),
('Women\'s Fashion', 'Dresses, everyday tops, evening wear, and contemporary apparel.', 'assets/products/dress.jpg'),
('Kids', 'Comfortable apparel, soft essentials, and playful wear for children.', 'assets/products/shirt.jpg'),
('Electronics', 'Premium noise-cancelling audio, Bluetooth speakers, and accessories.', 'assets/products/headphones.jpg'),
('Beauty', 'Botanical serums, facial skincare kits, and clean organic cosmetics.', 'assets/products/skincare.jpg'),
('Shoes', 'Cloud-knit lightweight sneakers and casual footwear.', 'assets/products/sneakers.jpg'),
('Home & Kitchen', 'Ceramic dinnerware, cold-brew presses, and modern desk lamps.', 'assets/products/dinner.jpg'),
('Bags & Accessories', 'Satin crossbodies, durable laptop sleeves, and insulated bottles.', 'assets/products/bag.jpg'),
('Watches', 'AMOLED smartwatches, fitness bands, and classic chronographs.', 'assets/products/watch.jpg'),
('Toys', 'Educational games, creative puzzles, and interactive toys.', 'assets/products/book.jpg'),
('Sports & Fitness', 'Activewear, yoga accessories, and fitness equipment.', 'assets/products/watch.jpg'),
('Books', 'Mindfulness journals, culinary cookbooks, and curated bestsellers.', 'assets/products/book.jpg'),
('Groceries', 'Artisanal coffee beans, organic snacks, and kitchen pantry items.', 'assets/products/coffee.jpg'),
('Computers', 'Lightweight laptops, 4K monitors, and productivity accessories.', 'assets/products/laptop.jpg'),
('Offers & Deals', 'Exclusive seasonal discounts and promotional warehouse specials.', 'assets/products/headphones.jpg')
ON DUPLICATE KEY UPDATE description=VALUES(description);

-- Initial Coupons
INSERT INTO coupons (code, discount_percentage, minimum_order_amount, expiry_date, active) VALUES
('WELCOME10', 10, 500.00, '2027-12-31', TRUE),
('FESTIVE20', 20, 1500.00, '2027-12-31', TRUE),
('SPHERE50', 50, 5000.00, '2027-12-31', TRUE)
ON DUPLICATE KEY UPDATE discount_percentage=VALUES(discount_percentage);
