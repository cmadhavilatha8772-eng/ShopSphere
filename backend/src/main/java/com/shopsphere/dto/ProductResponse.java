package com.shopsphere.dto;

import com.shopsphere.entity.Product;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public class ProductResponse {

    private Long id;
    private String name;
    private String title; // alias for seamless compatibility with frontend
    private String description;
    private BigDecimal price;
    private BigDecimal originalPrice;
    private Integer discount;
    private String brand;
    private Integer stock;
    private BigDecimal rating;
    private Integer reviewCount;
    private String imageUrl;
    private String image; // alias for seamless compatibility with frontend
    private Long categoryId;
    private String categoryName;
    private String category; // alias for seamless frontend
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public ProductResponse() {}

    public ProductResponse(Product product) {
        if (product != null) {
            this.id = product.getId();
            this.name = product.getName();
            this.title = product.getName();
            this.description = product.getDescription();
            this.price = product.getPrice();
            this.originalPrice = product.getOriginalPrice();
            this.discount = product.getDiscount();
            this.brand = product.getBrand();
            this.stock = product.getStock();
            this.rating = product.getRating();
            this.reviewCount = product.getReviewCount();
            this.imageUrl = product.getImageUrl();
            this.image = product.getImageUrl();
            if (product.getCategory() != null) {
                this.categoryId = product.getCategory().getId();
                this.categoryName = product.getCategory().getName();
                this.category = product.getCategory().getName();
            }
            this.createdAt = product.getCreatedAt();
            this.updatedAt = product.getUpdatedAt();
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }

    public BigDecimal getOriginalPrice() { return originalPrice; }
    public void setOriginalPrice(BigDecimal originalPrice) { this.originalPrice = originalPrice; }

    public Integer getDiscount() { return discount; }
    public void setDiscount(Integer discount) { this.discount = discount; }

    public String getBrand() { return brand; }
    public void setBrand(String brand) { this.brand = brand; }

    public Integer getStock() { return stock; }
    public void setStock(Integer stock) { this.stock = stock; }

    public BigDecimal getRating() { return rating; }
    public void setRating(BigDecimal rating) { this.rating = rating; }

    public Integer getReviewCount() { return reviewCount; }
    public void setReviewCount(Integer reviewCount) { this.reviewCount = reviewCount; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public String getImage() { return image; }
    public void setImage(String image) { this.image = image; }

    public Long getCategoryId() { return categoryId; }
    public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }

    public String getCategoryName() { return categoryName; }
    public void setCategoryName(String categoryName) { this.categoryName = categoryName; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
