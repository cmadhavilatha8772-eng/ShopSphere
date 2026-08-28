package com.shopsphere.controller;

import com.shopsphere.dto.ProductResponse;
import com.shopsphere.security.UserPrincipal;
import com.shopsphere.service.WishlistService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/wishlist")
public class WishlistController {

    private final WishlistService wishlistService;

    public WishlistController(WishlistService wishlistService) {
        this.wishlistService = wishlistService;
    }

    @GetMapping
    public ResponseEntity<List<ProductResponse>> getWishlist(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        List<ProductResponse> response = wishlistService.getUserWishlist(userPrincipal.getId());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{productId}")
    public ResponseEntity<List<ProductResponse>> addToWishlist(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long productId) {
        List<ProductResponse> response = wishlistService.addToWishlist(userPrincipal.getId(), productId);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{productId}")
    public ResponseEntity<List<ProductResponse>> removeFromWishlist(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long productId) {
        List<ProductResponse> response = wishlistService.removeFromWishlist(userPrincipal.getId(), productId);
        return ResponseEntity.ok(response);
    }
}
