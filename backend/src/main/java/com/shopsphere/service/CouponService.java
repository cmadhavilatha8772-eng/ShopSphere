package com.shopsphere.service;

import com.shopsphere.dto.CouponRequest;
import com.shopsphere.dto.CouponResponse;
import com.shopsphere.dto.ValidateCouponRequest;
import com.shopsphere.dto.ValidateCouponResponse;
import com.shopsphere.entity.Coupon;
import com.shopsphere.exception.BadRequestException;
import com.shopsphere.exception.ResourceNotFoundException;
import com.shopsphere.repository.CouponRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class CouponService {

    private final CouponRepository couponRepository;

    public CouponService(CouponRepository couponRepository) {
        this.couponRepository = couponRepository;
    }

    @Transactional(readOnly = true)
    public List<CouponResponse> getAllCoupons() {
        return couponRepository.findAll().stream()
                .map(CouponResponse::new)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ValidateCouponResponse validateCoupon(ValidateCouponRequest request) {
        if (request.getCode() == null || request.getCode().trim().isEmpty()) {
            return new ValidateCouponResponse(false, "Please enter a promo code");
        }

        Optional<Coupon> couponOpt = couponRepository.findByCodeIgnoreCase(request.getCode().trim());
        if (!couponOpt.isPresent()) {
            return new ValidateCouponResponse(false, "Invalid coupon code: " + request.getCode());
        }

        Coupon coupon = couponOpt.get();
        if (!Boolean.TRUE.equals(coupon.getActive())) {
            return new ValidateCouponResponse(false, "This coupon has expired or is no longer active");
        }

        BigDecimal cartTotal = request.getCartTotal() != null ? request.getCartTotal() : BigDecimal.ZERO;
        if (coupon.getMinimumOrderAmount() != null && cartTotal.compareTo(coupon.getMinimumOrderAmount()) < 0) {
            return new ValidateCouponResponse(false,
                    String.format("Minimum order amount of ₹%s required to apply this coupon",
                            coupon.getMinimumOrderAmount().setScale(2, RoundingMode.HALF_UP)));
        }

        BigDecimal discountPct = BigDecimal.valueOf(coupon.getDiscountPercentage());
        BigDecimal discountAmount = cartTotal.multiply(discountPct).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        BigDecimal finalAmount = cartTotal.subtract(discountAmount);
        if (finalAmount.compareTo(BigDecimal.ZERO) < 0) {
            finalAmount = BigDecimal.ZERO;
        }

        return new ValidateCouponResponse(
                true,
                String.format("Coupon applied! %d%% discount saved you ₹%s", coupon.getDiscountPercentage(), discountAmount),
                coupon.getCode(),
                coupon.getDiscountPercentage(),
                discountAmount,
                finalAmount
        );
    }

    @Transactional
    public CouponResponse createCoupon(CouponRequest request) {
        if (couponRepository.existsByCodeIgnoreCase(request.getCode().trim())) {
            throw new BadRequestException("Coupon with code already exists: " + request.getCode());
        }

        Coupon coupon = new Coupon(
                request.getCode().toUpperCase().trim(),
                request.getDiscountPercentage(),
                request.getMinimumOrderAmount(),
                request.getExpiryDate(),
                request.getActive() != null ? request.getActive() : true
        );

        Coupon saved = couponRepository.save(coupon);
        return new CouponResponse(saved);
    }

    @Transactional
    public void deleteCoupon(Long id) {
        if (!couponRepository.existsById(id)) {
            throw new ResourceNotFoundException("Coupon not found with id: " + id);
        }
        couponRepository.deleteById(id);
    }
}
