package com.shopsphere.dto;

import com.shopsphere.entity.Coupon;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public class CouponResponse {

    private Long id;
    private String code;
    private Integer discountPercentage;
    private BigDecimal minimumOrderAmount;
    private String expiryDate;
    private Boolean active;
    private LocalDateTime createdAt;

    public CouponResponse() {}

    public CouponResponse(Coupon coupon) {
        if (coupon != null) {
            this.id = coupon.getId();
            this.code = coupon.getCode();
            this.discountPercentage = coupon.getDiscountPercentage();
            this.minimumOrderAmount = coupon.getMinimumOrderAmount();
            this.expiryDate = coupon.getExpiryDate();
            this.active = coupon.getActive();
            this.createdAt = coupon.getCreatedAt();
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public Integer getDiscountPercentage() { return discountPercentage; }
    public void setDiscountPercentage(Integer discountPercentage) { this.discountPercentage = discountPercentage; }

    public BigDecimal getMinimumOrderAmount() { return minimumOrderAmount; }
    public void setMinimumOrderAmount(BigDecimal minimumOrderAmount) { this.minimumOrderAmount = minimumOrderAmount; }

    public String getExpiryDate() { return expiryDate; }
    public void setExpiryDate(String expiryDate) { this.expiryDate = expiryDate; }

    public Boolean getActive() { return active; }
    public void setActive(Boolean active) { this.active = active; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
