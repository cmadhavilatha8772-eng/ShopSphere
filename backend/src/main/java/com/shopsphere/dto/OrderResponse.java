package com.shopsphere.dto;

import com.shopsphere.entity.Order;
import com.shopsphere.entity.OrderStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

public class OrderResponse {

    private Long id;
    private Long userId;
    private String customerName;
    private String customerEmail;
    private BigDecimal totalAmount;
    private BigDecimal total; // alias
    private OrderStatus status;
    private String paymentMethod;
    private String shippingName;
    private String shippingPhone;
    private String shippingAddress;
    private String shippingCity;
    private String shippingState;
    private String shippingPincode;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<OrderItemDto> items = new ArrayList<>();
    private Integer itemCount = 0;

    public OrderResponse() {}

    public OrderResponse(Order order) {
        if (order != null) {
            this.id = order.getId();
            if (order.getUser() != null) {
                this.userId = order.getUser().getId();
                this.customerName = order.getUser().getName();
                this.customerEmail = order.getUser().getEmail();
            }
            this.totalAmount = order.getTotalAmount();
            this.total = order.getTotalAmount();
            this.status = order.getStatus();
            this.paymentMethod = order.getPaymentMethod();
            this.shippingName = order.getShippingName();
            this.shippingPhone = order.getShippingPhone();
            this.shippingAddress = order.getShippingAddress();
            this.shippingCity = order.getShippingCity();
            this.shippingState = order.getShippingState();
            this.shippingPincode = order.getShippingPincode();
            this.createdAt = order.getCreatedAt();
            this.updatedAt = order.getUpdatedAt();
            if (order.getOrderItems() != null) {
                this.items = order.getOrderItems().stream().map(OrderItemDto::new).collect(Collectors.toList());
                this.itemCount = this.items.stream().mapToInt(OrderItemDto::getQuantity).sum();
            }
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }

    public String getCustomerEmail() { return customerEmail; }
    public void setCustomerEmail(String customerEmail) { this.customerEmail = customerEmail; }

    public BigDecimal getTotalAmount() { return totalAmount; }
    public void setTotalAmount(BigDecimal totalAmount) { this.totalAmount = totalAmount; }

    public BigDecimal getTotal() { return total; }
    public void setTotal(BigDecimal total) { this.total = total; }

    public OrderStatus getStatus() { return status; }
    public void setStatus(OrderStatus status) { this.status = status; }

    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }

    public String getShippingName() { return shippingName; }
    public void setShippingName(String shippingName) { this.shippingName = shippingName; }

    public String getShippingPhone() { return shippingPhone; }
    public void setShippingPhone(String shippingPhone) { this.shippingPhone = shippingPhone; }

    public String getShippingAddress() { return shippingAddress; }
    public void setShippingAddress(String shippingAddress) { this.shippingAddress = shippingAddress; }

    public String getShippingCity() { return shippingCity; }
    public void setShippingCity(String shippingCity) { this.shippingCity = shippingCity; }

    public String getShippingState() { return shippingState; }
    public void setShippingState(String shippingState) { this.shippingState = shippingState; }

    public String getShippingPincode() { return shippingPincode; }
    public void setShippingPincode(String shippingPincode) { this.shippingPincode = shippingPincode; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public List<OrderItemDto> getItems() { return items; }
    public void setItems(List<OrderItemDto> items) { this.items = items; }

    public Integer getItemCount() { return itemCount; }
    public void setItemCount(Integer itemCount) { this.itemCount = itemCount; }
}
