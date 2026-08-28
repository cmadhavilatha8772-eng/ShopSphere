package com.shopsphere.dto;

import java.math.BigDecimal;
import java.util.List;

public class DashboardStatsDto {

    private long totalProducts;
    private long totalCategories;
    private long totalOrders;
    private long totalCustomers;
    private BigDecimal totalRevenue;
    private long pendingOrders;
    private long lowStockProducts;
    private List<OrderResponse> recentOrders;
    private List<ProductResponse> lowStockList;

    public DashboardStatsDto() {}

    public long getTotalProducts() { return totalProducts; }
    public void setTotalProducts(long totalProducts) { this.totalProducts = totalProducts; }

    public long getTotalCategories() { return totalCategories; }
    public void setTotalCategories(long totalCategories) { this.totalCategories = totalCategories; }

    public long getTotalOrders() { return totalOrders; }
    public void setTotalOrders(long totalOrders) { this.totalOrders = totalOrders; }

    public long getTotalCustomers() { return totalCustomers; }
    public void setTotalCustomers(long totalCustomers) { this.totalCustomers = totalCustomers; }

    public BigDecimal getTotalRevenue() { return totalRevenue; }
    public void setTotalRevenue(BigDecimal totalRevenue) { this.totalRevenue = totalRevenue; }

    public long getPendingOrders() { return pendingOrders; }
    public void setPendingOrders(long pendingOrders) { this.pendingOrders = pendingOrders; }

    public long getLowStockProducts() { return lowStockProducts; }
    public void setLowStockProducts(long lowStockProducts) { this.lowStockProducts = lowStockProducts; }

    public List<OrderResponse> getRecentOrders() { return recentOrders; }
    public void setRecentOrders(List<OrderResponse> recentOrders) { this.recentOrders = recentOrders; }

    public List<ProductResponse> getLowStockList() { return lowStockList; }
    public void setLowStockList(List<ProductResponse> lowStockList) { this.lowStockList = lowStockList; }
}
