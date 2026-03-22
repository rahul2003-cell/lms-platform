package com.lms.dto.response;

import lombok.*;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class RatingResponse {
    private Long id;
    private Long courseId;
    private UserResponse student;
    private Integer rating;
    private String review;
    private LocalDateTime createdAt;
}
