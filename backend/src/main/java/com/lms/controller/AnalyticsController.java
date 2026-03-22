package com.lms.controller;

import com.lms.dto.response.AnalyticsResponse;
import com.lms.security.UserDetailsImpl;
import com.lms.service.impl.TenantService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/analytics")
@RequiredArgsConstructor
@Tag(name = "Analytics")
public class AnalyticsController {

    private final TenantService tenantService;

    @GetMapping("/dashboard")
    @PreAuthorize("hasAnyRole('ADMIN','INSTRUCTOR')")
    public ResponseEntity<AnalyticsResponse> getDashboard(
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        return ResponseEntity.ok(tenantService.getTenantAnalytics(currentUser.getTenantId()));
    }
}
