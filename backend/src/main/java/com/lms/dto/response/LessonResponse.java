package com.lms.dto.response;

import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class LessonResponse {
    private Long id;
    private Long moduleId;
    private String title;
    private String content;
    private String videoUrl;
    private Integer durationMinutes;
    private String lessonType;
    private Integer orderIndex;
    private Boolean isPublished;
    private Boolean isPreview;
    private Boolean isCompleted; // for student view
}
