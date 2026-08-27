package com.shopsphere.service;

import com.shopsphere.dto.CartItemRequest;
import com.shopsphere.dto.CartItemResponse;
import com.shopsphere.model.CartItem;
import com.shopsphere.model.Product;
import com.shopsphere.model.User;
import com.shopsphere.repository.CartItemRepository;
import com.shopsphere.repository.ProductRepository;
import com.shopsphere.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CartService {

    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public List<CartItemResponse> getCart(String email) {
        User user = getUser(email);
        return cartItemRepository.findByUser_Id(user.getId()).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public List<CartItemResponse> addToCart(String email, CartItemRequest request) {
        User user = getUser(email);
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));

        CartItem item = cartItemRepository.findByUser_IdAndProduct_Id(user.getId(), product.getId())
                .map(existing -> {
                    existing.setQuantity(existing.getQuantity() + request.getQuantity());
                    return existing;
                })
                .orElse(CartItem.builder().user(user).product(product).quantity(request.getQuantity()).build());

        cartItemRepository.save(item);
        return getCart(email);
    }

    public List<CartItemResponse> updateQuantity(String email, Long productId, Integer quantity) {
        User user = getUser(email);
        CartItem item = cartItemRepository.findByUser_IdAndProduct_Id(user.getId(), productId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Item not in cart"));
        item.setQuantity(quantity);
        cartItemRepository.save(item);
        return getCart(email);
    }

    public List<CartItemResponse> removeFromCart(String email, Long productId) {
        User user = getUser(email);
        cartItemRepository.deleteByUser_IdAndProduct_Id(user.getId(), productId);
        return getCart(email);
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
    }

    private CartItemResponse toResponse(CartItem item) {
        return new CartItemResponse(
                item.getId(),
                item.getProduct().getId(),
                item.getProduct().getName(),
                item.getProduct().getImageUrl(),
                item.getProduct().getPrice(),
                item.getQuantity(),
                item.getProduct().getPrice().multiply(java.math.BigDecimal.valueOf(item.getQuantity()))
        );
    }
}
