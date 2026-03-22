package com.lms.dto.response;

import lombok.*;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class AnnouncementResponse {
    private Long id;
    private Long tenantId;
    private Long courseId;
    private String courseTitle;
    private String authorName;
    private String title;
    private String content;
    private LocalDateTime createdAt;
}
