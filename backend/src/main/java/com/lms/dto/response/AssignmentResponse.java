package com.lms.dto.response;

import lombok.*;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class AssignmentResponse {
    private Long id;
    private Long lessonId;
    private Long courseId;
    private String title;
    private String description;
    private String instructions;
    private Integer maxScore;
    private LocalDateTime dueDate;
    private Boolean allowLateSubmission;
    private LocalDateTime createdAt;
    // student context
    private SubmissionResponse mySubmission;
}
