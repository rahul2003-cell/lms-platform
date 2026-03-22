package com.lms.dto.response;

import lombok.*;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class TenantResponse {
    private Long id;
    private String name;
    private String subdomain;
    private String logoUrl;
    private String primaryColor;
    private String secondaryColor;
    private String orgEmail;
    private String orgPhone;
    private String address;
    private Boolean isActive;
    private Integer maxUsers;
    private Integer maxCourses;
    private String plan;
    private LocalDateTime createdAt;
    // analytics counts
    private Long totalUsers;
    private Long totalCourses;
    private Long totalEnrollments;
}
