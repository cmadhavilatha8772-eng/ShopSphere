package com.shopsphere.config;

import com.shopsphere.model.Category;
import com.shopsphere.model.Product;
import com.shopsphere.repository.CategoryRepository;
import com.shopsphere.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

/**
 * Seeds the in-memory H2 database with sample categories and products so the
 * app is demo-ready immediately after startup, with no manual data entry.
 */
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    @Override
    public void run(String... args) {
        if (categoryRepository.count() > 0) return;

        Map<String, Category> categories = Map.of(
                "electronics", categoryRepository.save(Category.builder().name("Electronics").slug("electronics").icon("laptop").build()),
                "fashion", categoryRepository.save(Category.builder().name("Fashion").slug("fashion").icon("shirt").build()),
                "home", categoryRepository.save(Category.builder().name("Home & Kitchen").slug("home").icon("home").build()),
                "books", categoryRepository.save(Category.builder().name("Books").slug("books").icon("book").build()),
                "sports", categoryRepository.save(Category.builder().name("Sports & Fitness").slug("sports").icon("dumbbell").build())
        );

        List<Product> products = List.of(
                Product.builder().name("Wireless Noise-Cancelling Headphones").description("Over-ear Bluetooth headphones with 30-hour battery life and active noise cancellation.")
                        .price(new BigDecimal("2999")).mrp(new BigDecimal("4999")).imageUrl("https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500")
                        .stock(120).rating(4.3).ratingCount(2847).brand("SonicWave").category(categories.get("electronics")).build(),
                Product.builder().name("27-inch 4K Monitor").description("Ultra HD IPS display with 99% sRGB coverage, ideal for design and development work.")
                        .price(new BigDecimal("18999")).mrp(new BigDecimal("24999")).imageUrl("https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500")
                        .stock(45).rating(4.6).ratingCount(931).brand("ViewPro").category(categories.get("electronics")).build(),
                Product.builder().name("Mechanical Keyboard (Hot-swappable)").description("Tactile brown switches, RGB backlight, aluminium frame.")
                        .price(new BigDecimal("4499")).mrp(new BigDecimal("5999")).imageUrl("https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500")
                        .stock(200).rating(4.5).ratingCount(1523).brand("KeyForge").category(categories.get("electronics")).build(),
                Product.builder().name("Smartwatch Series X").description("AMOLED display, heart-rate and SpO2 tracking, 7-day battery.")
                        .price(new BigDecimal("6999")).mrp(new BigDecimal("9999")).imageUrl("https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500")
                        .stock(80).rating(4.2).ratingCount(3021).brand("PulseTech").category(categories.get("electronics")).build(),

                Product.builder().name("Men's Slim Fit Cotton Shirt").description("Breathable cotton casual shirt, machine washable.")
                        .price(new BigDecimal("799")).mrp(new BigDecimal("1499")).imageUrl("https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=500")
                        .stock(300).rating(4.0).ratingCount(612).brand("Urban Thread").category(categories.get("fashion")).build(),
                Product.builder().name("Women's Running Shoes").description("Lightweight mesh upper with cushioned sole for daily runs.")
                        .price(new BigDecimal("1999")).mrp(new BigDecimal("3499")).imageUrl("https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=500")
                        .stock(150).rating(4.4).ratingCount(2210).brand("StrideFit").category(categories.get("fashion")).build(),
                Product.builder().name("Denim Jacket").description("Classic washed denim jacket, unisex fit.")
                        .price(new BigDecimal("1599")).mrp(new BigDecimal("2299")).imageUrl("https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=500")
                        .stock(90).rating(4.1).ratingCount(455).brand("Urban Thread").category(categories.get("fashion")).build(),

                Product.builder().name("Non-stick Cookware Set (5-piece)").description("Induction-friendly non-stick cookware with heat-resistant handles.")
                        .price(new BigDecimal("2499")).mrp(new BigDecimal("3999")).imageUrl("https://images.unsplash.com/photo-1584990347449-a5d9f800a783?w=500")
                        .stock(70).rating(4.5).ratingCount(890).brand("HomeCraft").category(categories.get("home")).build(),
                Product.builder().name("Memory Foam Pillow (Set of 2)").description("Ergonomic cervical support pillow with cooling gel layer.")
                        .price(new BigDecimal("1299")).mrp(new BigDecimal("1999")).imageUrl("https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=500")
                        .stock(180).rating(4.3).ratingCount(1340).brand("SleepWell").category(categories.get("home")).build(),
                Product.builder().name("LED Desk Lamp with Wireless Charger").description("Adjustable brightness, built-in Qi charging pad.")
                        .price(new BigDecimal("1799")).mrp(new BigDecimal("2599")).imageUrl("https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=500")
                        .stock(60).rating(4.4).ratingCount(506).brand("BrightSpace").category(categories.get("home")).build(),

                Product.builder().name("Atomic Habits").description("A practical guide to building good habits and breaking bad ones.")
                        .price(new BigDecimal("399")).mrp(new BigDecimal("599")).imageUrl("https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=500")
                        .stock(500).rating(4.8).ratingCount(15230).brand("Penguin").category(categories.get("books")).build(),
                Product.builder().name("Clean Code").description("A handbook of agile software craftsmanship for developers.")
                        .price(new BigDecimal("549")).mrp(new BigDecimal("799")).imageUrl("https://images.unsplash.com/photo-1532012197267-da84d127e765?w=500")
                        .stock(210).rating(4.6).ratingCount(4021).brand("Prentice Hall").category(categories.get("books")).build(),

                Product.builder().name("Yoga Mat (6mm, Non-slip)").description("Extra-thick eco-friendly TPE yoga mat with carry strap.")
                        .price(new BigDecimal("899")).mrp(new BigDecimal("1499")).imageUrl("https://images.unsplash.com/photo-1592432678016-e910b452f9a2?w=500")
                        .stock(220).rating(4.5).ratingCount(1780).brand("FlexFit").category(categories.get("sports")).build(),
                Product.builder().name("Adjustable Dumbbell Set (20kg)").description("Space-saving adjustable dumbbells for home workouts.")
                        .price(new BigDecimal("3499")).mrp(new BigDecimal("4999")).imageUrl("https://images.unsplash.com/photo-1638536532686-d610adfc8e5c?w=500")
                        .stock(40).rating(4.7).ratingCount(632).brand("IronCore").category(categories.get("sports")).build()
        );

        productRepository.saveAll(products);
    }
}
