package com.lms.dto.response;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class CourseResponse {
    private Long id;
    private Long tenantId;
    private String title;
    private String description;
    private String shortDescription;
    private String thumbnailUrl;
    private BigDecimal price;
    private Boolean isFree;
    private String status;
    private String difficulty;
    private Integer durationHours;
    private String language;
    private String tags;
    private Integer totalEnrolled;
    private BigDecimal ratingAvg;
    private Integer ratingCount;
    private UserResponse instructor;
    private String categoryName;
    private Long categoryId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<ModuleResponse> modules;
    // for student view
    private Integer progressPercent;
    private Boolean isEnrolled;
}
