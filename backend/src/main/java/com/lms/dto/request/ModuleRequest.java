package com.lms.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class ModuleRequest {
    @NotBlank @Size(max = 200)
    private String title;
    private String description;
    private Integer orderIndex;
    private Boolean isPublished = false;
}
