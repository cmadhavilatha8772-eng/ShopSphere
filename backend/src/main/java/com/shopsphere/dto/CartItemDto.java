package com.shopsphere.dto;

import com.shopsphere.entity.CartItem;
import java.math.BigDecimal;

public class CartItemDto {

    private Long id;
    private Long productId;
    private String productName;
    private String title; // alias
    private String imageUrl;
    private String image; // alias
    private BigDecimal price;
    private Integer quantity;
    private BigDecimal subtotal;
    private Integer stock;

    public CartItemDto() {}

    public CartItemDto(CartItem item) {
        if (item != null) {
            this.id = item.getId();
            if (item.getProduct() != null) {
                this.productId = item.getProduct().getId();
                this.productName = item.getProduct().getName();
                this.title = item.getProduct().getName();
                this.imageUrl = item.getProduct().getImageUrl();
                this.image = item.getProduct().getImageUrl();
                this.price = item.getProduct().getPrice();
                this.stock = item.getProduct().getStock();
                this.quantity = item.getQuantity();
                this.subtotal = this.price.multiply(BigDecimal.valueOf(this.quantity));
            }
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getProductId() { return productId; }
    public void setProductId(Long productId) { this.productId = productId; }

    public String getProductName() { return productName; }
    public void setProductName(String productName) { this.productName = productName; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public String getImage() { return image; }
    public void setImage(String image) { this.image = image; }

    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }

    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }

    public BigDecimal getSubtotal() { return subtotal; }
    public void setSubtotal(BigDecimal subtotal) { this.subtotal = subtotal; }

    public Integer getStock() { return stock; }
    public void setStock(Integer stock) { this.stock = stock; }
}
