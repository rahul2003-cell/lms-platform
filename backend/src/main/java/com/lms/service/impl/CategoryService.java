package com.lms.service.impl;

import com.lms.dto.request.CategoryRequest;
import com.lms.dto.response.CategoryResponse;
import com.lms.entity.Category;
import com.lms.entity.Tenant;
import com.lms.exception.ResourceNotFoundException;
import com.lms.repository.CategoryRepository;
import com.lms.repository.TenantRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final TenantRepository tenantRepository;

    public List<CategoryResponse> getByTenant(Long tenantId) {
        return categoryRepository.findByTenantId(tenantId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional
    public CategoryResponse create(Long tenantId, CategoryRequest req) {
        Tenant tenant = tenantRepository.findById(tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Tenant", tenantId));
        Category cat = Category.builder()
                .tenant(tenant).name(req.getName())
                .description(req.getDescription()).icon(req.getIcon())
                .build();
        return toResponse(categoryRepository.save(cat));
    }

    @Transactional
    public CategoryResponse update(Long id, CategoryRequest req) {
        Category cat = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category", id));
        cat.setName(req.getName());
        if (req.getDescription() != null) cat.setDescription(req.getDescription());
        if (req.getIcon() != null) cat.setIcon(req.getIcon());
        return toResponse(categoryRepository.save(cat));
    }

    @Transactional
    public void delete(Long id) {
        if (!categoryRepository.existsById(id))
            throw new ResourceNotFoundException("Category", id);
        categoryRepository.deleteById(id);
    }

    private CategoryResponse toResponse(Category c) {
        return CategoryResponse.builder()
                .id(c.getId()).tenantId(c.getTenant().getId())
                .name(c.getName()).description(c.getDescription())
                .icon(c.getIcon()).createdAt(c.getCreatedAt())
                .build();
    }
}
