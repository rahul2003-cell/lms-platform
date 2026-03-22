package com.lms.service.impl;

import com.lms.dto.request.TenantRequest;
import com.lms.dto.response.AnalyticsResponse;
import com.lms.dto.response.PageResponse;
import com.lms.dto.response.TenantResponse;
import com.lms.entity.Tenant;
import com.lms.enums.CourseStatus;
import com.lms.enums.EnrollmentStatus;
import com.lms.enums.Role;
import com.lms.exception.BadRequestException;
import com.lms.exception.ResourceNotFoundException;
import com.lms.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class TenantService {

    private final TenantRepository tenantRepository;
    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;

    public PageResponse<TenantResponse> getAllTenants(String search, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Tenant> tenants = tenantRepository.searchTenants(search, pageable);
        Page<TenantResponse> mapped = tenants.map(this::toResponse);
        return PageResponse.of(mapped);
    }

    public TenantResponse getTenantById(Long id) {
        return toResponse(findById(id));
    }

    @Transactional
    public TenantResponse createTenant(TenantRequest req) {
        if (tenantRepository.existsBySubdomain(req.getSubdomain())) {
            throw new BadRequestException("Subdomain '" + req.getSubdomain() + "' is already taken");
        }
        Tenant tenant = Tenant.builder()
                .name(req.getName())
                .subdomain(req.getSubdomain())
                .logoUrl(req.getLogoUrl())
                .primaryColor(req.getPrimaryColor() != null ? req.getPrimaryColor() : "#4F46E5")
                .secondaryColor(req.getSecondaryColor() != null ? req.getSecondaryColor() : "#7C3AED")
                .orgEmail(req.getOrgEmail())
                .orgPhone(req.getOrgPhone())
                .address(req.getAddress())
                .maxUsers(req.getMaxUsers() != null ? req.getMaxUsers() : 100)
                .maxCourses(req.getMaxCourses() != null ? req.getMaxCourses() : 50)
                .plan(req.getPlan() != null ? req.getPlan() : "BASIC")
                .isActive(true)
                .build();
        return toResponse(tenantRepository.save(tenant));
    }

    @Transactional
    public TenantResponse updateTenant(Long id, TenantRequest req) {
        Tenant tenant = findById(id);
        if (!tenant.getSubdomain().equals(req.getSubdomain()) &&
                tenantRepository.existsBySubdomain(req.getSubdomain())) {
            throw new BadRequestException("Subdomain '" + req.getSubdomain() + "' is already taken");
        }
        tenant.setName(req.getName());
        tenant.setSubdomain(req.getSubdomain());
        if (req.getLogoUrl() != null) tenant.setLogoUrl(req.getLogoUrl());
        if (req.getPrimaryColor() != null) tenant.setPrimaryColor(req.getPrimaryColor());
        if (req.getSecondaryColor() != null) tenant.setSecondaryColor(req.getSecondaryColor());
        if (req.getOrgEmail() != null) tenant.setOrgEmail(req.getOrgEmail());
        if (req.getOrgPhone() != null) tenant.setOrgPhone(req.getOrgPhone());
        if (req.getAddress() != null) tenant.setAddress(req.getAddress());
        if (req.getMaxUsers() != null) tenant.setMaxUsers(req.getMaxUsers());
        if (req.getMaxCourses() != null) tenant.setMaxCourses(req.getMaxCourses());
        if (req.getPlan() != null) tenant.setPlan(req.getPlan());
        return toResponse(tenantRepository.save(tenant));
    }

    @Transactional
    public void toggleActive(Long id) {
        Tenant tenant = findById(id);
        tenant.setIsActive(!tenant.getIsActive());
        tenantRepository.save(tenant);
    }

    @Transactional
    public void deleteTenant(Long id) {
        if (!tenantRepository.existsById(id)) throw new ResourceNotFoundException("Tenant", id);
        tenantRepository.deleteById(id);
    }

    public AnalyticsResponse getTenantAnalytics(Long tenantId) {
        return AnalyticsResponse.builder()
                .totalUsers(userRepository.countByTenantId(tenantId))
                .totalStudents(userRepository.countByTenantIdAndRole(tenantId, Role.STUDENT))
                .totalInstructors(userRepository.countByTenantIdAndRole(tenantId, Role.INSTRUCTOR))
                .totalAdmins(userRepository.countByTenantIdAndRole(tenantId, Role.ADMIN))
                .totalCourses(courseRepository.countByTenantId(tenantId))
                .publishedCourses(courseRepository.countByTenantIdAndStatus(tenantId, CourseStatus.PUBLISHED))
                .draftCourses(courseRepository.countByTenantIdAndStatus(tenantId, CourseStatus.DRAFT))
                .totalEnrollments(enrollmentRepository.countByTenantId(tenantId))
                .activeEnrollments(enrollmentRepository.countByTenantIdAndStatus(tenantId, EnrollmentStatus.ACTIVE))
                .completedEnrollments(enrollmentRepository.countByTenantIdAndStatus(tenantId, EnrollmentStatus.COMPLETED))
                .build();
    }

    private Tenant findById(Long id) {
        return tenantRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tenant", id));
    }

    private TenantResponse toResponse(Tenant t) {
        return TenantResponse.builder()
                .id(t.getId())
                .name(t.getName())
                .subdomain(t.getSubdomain())
                .logoUrl(t.getLogoUrl())
                .primaryColor(t.getPrimaryColor())
                .secondaryColor(t.getSecondaryColor())
                .orgEmail(t.getOrgEmail())
                .orgPhone(t.getOrgPhone())
                .address(t.getAddress())
                .isActive(t.getIsActive())
                .maxUsers(t.getMaxUsers())
                .maxCourses(t.getMaxCourses())
                .plan(t.getPlan())
                .createdAt(t.getCreatedAt())
                .totalUsers(userRepository.countByTenantId(t.getId()))
                .totalCourses(courseRepository.countByTenantId(t.getId()))
                .totalEnrollments(enrollmentRepository.countByTenantId(t.getId()))
                .build();
    }
}
