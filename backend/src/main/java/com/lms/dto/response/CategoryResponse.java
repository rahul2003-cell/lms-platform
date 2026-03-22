package com.lms.dto.response;

import lombok.*;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class CategoryResponse {
    private Long id;
    private Long tenantId;
    private String name;
    private String description;
    private String icon;
    private LocalDateTime createdAt;
}
