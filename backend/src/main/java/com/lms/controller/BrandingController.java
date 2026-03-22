package com.lms.controller;

import com.lms.dto.response.TenantResponse;
import com.lms.exception.ResourceNotFoundException;
import com.lms.repository.TenantRepository;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * Public endpoint — no auth required.
 * Frontend calls GET /branding/{subdomain} on load to apply tenant colors/logo.
 */
@RestController
@RequestMapping("/branding")
@RequiredArgsConstructor
@Tag(name = "Branding")
public class BrandingController {

    private final TenantRepository tenantRepository;

    @GetMapping("/{subdomain}")
    public ResponseEntity<Map<String, Object>> getBranding(@PathVariable String subdomain) {
        var tenant = tenantRepository.findBySubdomain(subdomain)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No tenant found for subdomain: " + subdomain));

        return ResponseEntity.ok(Map.of(
                "id",             tenant.getId(),
                "name",           tenant.getName(),
                "logoUrl",        tenant.getLogoUrl() != null ? tenant.getLogoUrl() : "",
                "primaryColor",   tenant.getPrimaryColor(),
                "secondaryColor", tenant.getSecondaryColor(),
                "plan",           tenant.getPlan(),
                "isActive",       tenant.getIsActive()
        ));
    }
}
