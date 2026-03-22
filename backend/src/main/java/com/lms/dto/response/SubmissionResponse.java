package com.lms.dto.response;

import lombok.*;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class SubmissionResponse {
    private Long id;
    private Long assignmentId;
    private String assignmentTitle;
    private UserResponse student;
    private String content;
    private String fileUrl;
    private LocalDateTime submittedAt;
    private Integer score;
    private Integer maxScore;
    private String feedback;
    private LocalDateTime gradedAt;
    private String gradedByName;
    private String status;
    private Boolean isLate;
}
