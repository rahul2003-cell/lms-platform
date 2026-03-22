package com.lms.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class AssignmentRequest {
    @NotBlank @Size(max = 200)
    private String title;
    private String description;
    private String instructions;
    private Integer maxScore = 100;
    private LocalDateTime dueDate;
    private Boolean allowLateSubmission = true;
}
