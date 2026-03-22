package com.lms.dto.request;

import com.lms.enums.CourseStatus;
import com.lms.enums.Difficulty;
import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class CourseRequest {
    @NotBlank @Size(max = 200)
    private String title;

    private String description;
    private String shortDescription;
    private String thumbnailUrl;
    private BigDecimal price;
    private Boolean isFree = true;
    private CourseStatus status = CourseStatus.DRAFT;
    private Difficulty difficulty = Difficulty.BEGINNER;
    private Integer durationHours;
    private String language;
    private String tags;
    private Long categoryId;
}
