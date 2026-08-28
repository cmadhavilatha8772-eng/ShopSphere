package com.shopsphere.dto;

import java.math.BigDecimal;

public class ValidateCouponResponse {

    private boolean valid;
    private String message;
    private String code;
    private Integer discountPercentage;
    private BigDecimal discountAmount;
    private BigDecimal finalAmount;

    public ValidateCouponResponse() {}

    public ValidateCouponResponse(boolean valid, String message) {
        this.valid = valid;
        this.message = message;
    }

    public ValidateCouponResponse(boolean valid, String message, String code, Integer discountPercentage, BigDecimal discountAmount, BigDecimal finalAmount) {
        this.valid = valid;
        this.message = message;
        this.code = code;
        this.discountPercentage = discountPercentage;
        this.discountAmount = discountAmount;
        this.finalAmount = finalAmount;
    }

    public boolean isValid() { return valid; }
    public void setValid(boolean valid) { this.valid = valid; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public Integer getDiscountPercentage() { return discountPercentage; }
    public void setDiscountPercentage(Integer discountPercentage) { this.discountPercentage = discountPercentage; }

    public BigDecimal getDiscountAmount() { return discountAmount; }
    public void setDiscountAmount(BigDecimal discountAmount) { this.discountAmount = discountAmount; }

    public BigDecimal getFinalAmount() { return finalAmount; }
    public void setFinalAmount(BigDecimal finalAmount) { this.finalAmount = finalAmount; }
}
