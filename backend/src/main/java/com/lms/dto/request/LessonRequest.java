package com.lms.dto.request;

import com.lms.enums.LessonType;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class LessonRequest {
    @NotBlank @Size(max = 200)
    private String title;
    private String content;
    private String videoUrl;
    private Integer durationMinutes = 0;
    private LessonType lessonType = LessonType.TEXT;
    private Integer orderIndex = 0;
    private Boolean isPublished = false;
    private Boolean isPreview = false;
}
