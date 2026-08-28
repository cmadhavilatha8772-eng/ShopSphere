package com.shopsphere.service;

import com.shopsphere.dto.CustomerDto;
import com.shopsphere.dto.DashboardStatsDto;
import com.shopsphere.dto.OrderResponse;
import com.shopsphere.dto.ProductResponse;
import com.shopsphere.entity.OrderStatus;
import com.shopsphere.entity.User;
import com.shopsphere.repository.CategoryRepository;
import com.shopsphere.repository.OrderRepository;
import com.shopsphere.repository.ProductRepository;
import com.shopsphere.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AdminService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;

    public AdminService(ProductRepository productRepository, CategoryRepository categoryRepository,
                        OrderRepository orderRepository, UserRepository userRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public DashboardStatsDto getDashboardStats() {
        DashboardStatsDto stats = new DashboardStatsDto();

        stats.setTotalProducts(productRepository.count());
        stats.setTotalCategories(categoryRepository.count());
        stats.setTotalOrders(orderRepository.count());
        stats.setTotalCustomers(userRepository.count());

        BigDecimal revenue = orderRepository.calculateTotalRevenue();
        stats.setTotalRevenue(revenue != null ? revenue : BigDecimal.ZERO);

        stats.setPendingOrders(orderRepository.findByStatusOrderByCreatedAtDesc(OrderStatus.PENDING).size() +
                orderRepository.findByStatusOrderByCreatedAtDesc(OrderStatus.CONFIRMED).size());

        List<ProductResponse> lowStock = productRepository.findByStockLessThanEqual(5).stream()
                .map(ProductResponse::new)
                .collect(Collectors.toList());
        stats.setLowStockProducts(lowStock.size());
        stats.setLowStockList(lowStock);

        List<OrderResponse> recentOrders = orderRepository.findAllByOrderByCreatedAtDesc().stream()
                .limit(10)
                .map(OrderResponse::new)
                .collect(Collectors.toList());
        stats.setRecentOrders(recentOrders);

        return stats;
    }

    @Transactional(readOnly = true)
    public List<CustomerDto> getAllCustomers() {
        List<User> users = userRepository.findAll();
        return users.stream().map(user -> {
            long orderCount = orderRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).size();
            return new CustomerDto(user, orderCount);
        }).collect(Collectors.toList());
    }
}
