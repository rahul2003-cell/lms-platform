package com.lms.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class GradeRequest {
    @NotNull @Min(0)
    private Integer score;
    private String feedback;
}
