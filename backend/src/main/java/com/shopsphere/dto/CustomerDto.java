package com.shopsphere.dto;

import com.shopsphere.entity.User;
import java.time.LocalDateTime;

public class CustomerDto {

    private Long id;
    private String name;
    private String email;
    private String phone;
    private String role;
    private long totalOrders;
    private LocalDateTime createdAt;

    public CustomerDto() {}

    public CustomerDto(User user, long totalOrders) {
        if (user != null) {
            this.id = user.getId();
            this.name = user.getName();
            this.email = user.getEmail();
            this.phone = user.getPhone();
            this.role = user.getRole().name();
            this.createdAt = user.getCreatedAt();
            this.totalOrders = totalOrders;
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public long getTotalOrders() { return totalOrders; }
    public void setTotalOrders(long totalOrders) { this.totalOrders = totalOrders; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
