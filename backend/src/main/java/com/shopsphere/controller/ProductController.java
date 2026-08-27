package com.shopsphere.controller;

import com.shopsphere.model.Product;
import com.shopsphere.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    @GetMapping
    public Page<Product> list(@RequestParam(required = false) String category,
                               @RequestParam(required = false) String q,
                               Pageable pageable) {
        if (category != null) {
            return productService.findByCategory(category, pageable);
        }
        if (q != null && !q.isBlank()) {
            return productService.search(q, pageable);
        }
        return productService.findAll(pageable);
    }

    @GetMapping("/{id}")
    public Product getOne(@PathVariable Long id) {
        return productService.findById(id);
    }
}
