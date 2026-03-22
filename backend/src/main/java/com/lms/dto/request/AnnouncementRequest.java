package com.lms.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class AnnouncementRequest {
    @NotBlank @Size(max = 200)
    private String title;

    @NotBlank
    private String content;

    private Long courseId; // null = tenant-wide
}
