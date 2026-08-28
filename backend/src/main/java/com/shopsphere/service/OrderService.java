package com.shopsphere.service;

import com.shopsphere.dto.OrderRequest;
import com.shopsphere.dto.OrderResponse;
import com.shopsphere.dto.OrderStatusUpdateRequest;
import com.shopsphere.dto.ValidateCouponRequest;
import com.shopsphere.dto.ValidateCouponResponse;
import com.shopsphere.entity.*;
import com.shopsphere.exception.BadRequestException;
import com.shopsphere.exception.ResourceNotFoundException;
import com.shopsphere.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final ProductRepository productRepository;
    private final CartItemRepository cartItemRepository;
    private final UserRepository userRepository;
    private final CouponService couponService;

    public OrderService(OrderRepository orderRepository, OrderItemRepository orderItemRepository,
                        ProductRepository productRepository, CartItemRepository cartItemRepository,
                        UserRepository userRepository, CouponService couponService) {
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.productRepository = productRepository;
        this.cartItemRepository = cartItemRepository;
        this.userRepository = userRepository;
        this.couponService = couponService;
    }

    @Transactional
    public OrderResponse placeOrder(Long userId, OrderRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        List<CartItem> cartItems = cartItemRepository.findByUserIdOrderByCreatedAtDesc(userId);
        List<OrderItem> itemsToCreate = new ArrayList<>();
        BigDecimal rawTotal = BigDecimal.ZERO;

        if (request.getDirectItems() != null && !request.getDirectItems().isEmpty()) {
            for (OrderRequest.DirectOrderItemRequest direct : request.getDirectItems()) {
                Product product = productRepository.findById(direct.getProductId())
                        .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + direct.getProductId()));
                int qty = direct.getQuantity() != null ? direct.getQuantity() : 1;
                if (product.getStock() < qty) {
                    throw new BadRequestException("Not enough stock for " + product.getName() + ". Only " + product.getStock() + " available.");
                }
                product.setStock(product.getStock() - qty);
                productRepository.save(product);

                BigDecimal subtotal = product.getPrice().multiply(BigDecimal.valueOf(qty));
                rawTotal = rawTotal.add(subtotal);

                OrderItem orderItem = new OrderItem();
                orderItem.setProduct(product);
                orderItem.setProductName(product.getName());
                orderItem.setPrice(product.getPrice());
                orderItem.setQuantity(qty);
                orderItem.setSubtotal(subtotal);
                itemsToCreate.add(orderItem);
            }
        } else {
            if (cartItems.isEmpty()) {
                throw new BadRequestException("Your cart is empty. Cannot place an empty order.");
            }

            for (CartItem cartItem : cartItems) {
                Product product = cartItem.getProduct();
                if (product.getStock() < cartItem.getQuantity()) {
                    throw new BadRequestException("Not enough stock for " + product.getName() + ". Only " + product.getStock() + " available.");
                }
                product.setStock(product.getStock() - cartItem.getQuantity());
                productRepository.save(product);

                BigDecimal subtotal = product.getPrice().multiply(BigDecimal.valueOf(cartItem.getQuantity()));
                rawTotal = rawTotal.add(subtotal);

                OrderItem orderItem = new OrderItem();
                orderItem.setProduct(product);
                orderItem.setProductName(product.getName());
                orderItem.setPrice(product.getPrice());
                orderItem.setQuantity(cartItem.getQuantity());
                orderItem.setSubtotal(subtotal);
                itemsToCreate.add(orderItem);
            }

            // Clear cart
            cartItemRepository.deleteByUserId(userId);
        }

        BigDecimal finalTotal = rawTotal;
        if (request.getCouponCode() != null && !request.getCouponCode().trim().isEmpty()) {
            ValidateCouponResponse couponValidation = couponService.validateCoupon(
                    new ValidateCouponRequest(request.getCouponCode(), rawTotal));
            if (couponValidation.isValid() && couponValidation.getFinalAmount() != null) {
                finalTotal = couponValidation.getFinalAmount();
            }
        }

        Order order = new Order();
        order.setUser(user);
        order.setTotalAmount(finalTotal.setScale(2, RoundingMode.HALF_UP));
        order.setStatus(OrderStatus.CONFIRMED);
        order.setPaymentMethod(request.getPaymentMethod() != null ? request.getPaymentMethod() : "Cash on Delivery");
        order.setShippingName(request.getShippingName());
        order.setShippingPhone(request.getShippingPhone());
        order.setShippingAddress(request.getShippingAddress());
        order.setShippingCity(request.getShippingCity());
        order.setShippingState(request.getShippingState());
        order.setShippingPincode(request.getShippingPincode());

        Order savedOrder = orderRepository.save(order);

        for (OrderItem item : itemsToCreate) {
            item.setOrder(savedOrder);
            orderItemRepository.save(item);
            savedOrder.getOrderItems().add(item);
        }

        return new OrderResponse(savedOrder);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getUserOrders(Long userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(OrderResponse::new)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public OrderResponse getOrderById(Long orderId, Long userId, boolean isAdmin) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));

        if (!isAdmin && !order.getUser().getId().equals(userId)) {
            throw new BadRequestException("Unauthorized access to order");
        }

        return new OrderResponse(order);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(OrderResponse::new)
                .collect(Collectors.toList());
    }

    @Transactional
    public OrderResponse updateOrderStatus(Long orderId, OrderStatusUpdateRequest request) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));

        order.setStatus(request.getStatus());
        Order updated = orderRepository.save(order);
        return new OrderResponse(updated);
    }
}
