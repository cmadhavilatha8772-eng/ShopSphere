package com.shopsphere.service;

import com.shopsphere.dto.AddToCartRequest;
import com.shopsphere.dto.CartItemDto;
import com.shopsphere.dto.CartResponse;
import com.shopsphere.dto.UpdateCartRequest;
import com.shopsphere.entity.CartItem;
import com.shopsphere.entity.Product;
import com.shopsphere.entity.User;
import com.shopsphere.exception.BadRequestException;
import com.shopsphere.exception.ResourceNotFoundException;
import com.shopsphere.repository.CartItemRepository;
import com.shopsphere.repository.ProductRepository;
import com.shopsphere.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class CartService {

    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public CartService(CartItemRepository cartItemRepository, ProductRepository productRepository, UserRepository userRepository) {
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public CartResponse getUserCart(Long userId) {
        List<CartItem> items = cartItemRepository.findByUserIdOrderByCreatedAtDesc(userId);
        List<CartItemDto> dtos = items.stream().map(CartItemDto::new).collect(Collectors.toList());
        return new CartResponse(dtos);
    }

    @Transactional
    public CartResponse addToCart(Long userId, AddToCartRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        if (product.getStock() <= 0) {
            throw new BadRequestException("Product is out of stock");
        }

        Optional<CartItem> existing = cartItemRepository.findByUserIdAndProductId(userId, request.getProductId());
        if (existing.isPresent()) {
            CartItem item = existing.get();
            int newQuantity = item.getQuantity() + (request.getQuantity() != null ? request.getQuantity() : 1);
            if (newQuantity > product.getStock()) {
                newQuantity = product.getStock();
            }
            item.setQuantity(newQuantity);
            cartItemRepository.save(item);
        } else {
            int quantity = Math.min(request.getQuantity() != null ? request.getQuantity() : 1, product.getStock());
            CartItem newItem = new CartItem(user, product, quantity);
            cartItemRepository.save(newItem);
        }

        return getUserCart(userId);
    }

    @Transactional
    public CartResponse updateCartItem(Long userId, Long productId, UpdateCartRequest request) {
        if (request.getQuantity() <= 0) {
            cartItemRepository.deleteByUserIdAndProductId(userId, productId);
            return getUserCart(userId);
        }

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        CartItem item = cartItemRepository.findByUserIdAndProductId(userId, productId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found"));

        int qty = Math.min(request.getQuantity(), product.getStock());
        item.setQuantity(qty);
        cartItemRepository.save(item);

        return getUserCart(userId);
    }

    @Transactional
    public CartResponse removeFromCart(Long userId, Long productId) {
        cartItemRepository.deleteByUserIdAndProductId(userId, productId);
        return getUserCart(userId);
    }

    @Transactional
    public void clearCart(Long userId) {
        cartItemRepository.deleteByUserId(userId);
    }
}
