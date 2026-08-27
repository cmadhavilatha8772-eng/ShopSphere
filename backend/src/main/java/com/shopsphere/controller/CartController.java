package com.shopsphere.controller;

import com.shopsphere.dto.CartItemRequest;
import com.shopsphere.dto.CartItemResponse;
import com.shopsphere.service.CartService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @GetMapping
    public List<CartItemResponse> getCart(@AuthenticationPrincipal UserDetails user) {
        return cartService.getCart(user.getUsername());
    }

    @PostMapping
    public List<CartItemResponse> add(@AuthenticationPrincipal UserDetails user,
                                       @Valid @RequestBody CartItemRequest request) {
        return cartService.addToCart(user.getUsername(), request);
    }

    @PutMapping("/{productId}")
    public List<CartItemResponse> update(@AuthenticationPrincipal UserDetails user,
                                          @PathVariable Long productId,
                                          @RequestBody Map<String, Integer> body) {
        return cartService.updateQuantity(user.getUsername(), productId, body.get("quantity"));
    }

    @DeleteMapping("/{productId}")
    public List<CartItemResponse> remove(@AuthenticationPrincipal UserDetails user,
                                          @PathVariable Long productId) {
        return cartService.removeFromCart(user.getUsername(), productId);
    }
}
