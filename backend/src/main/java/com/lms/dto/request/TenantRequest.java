package com.lms.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class TenantRequest {
    @NotBlank @Size(max = 100)
    private String name;

    @NotBlank @Size(max = 50)
    @Pattern(regexp = "^[a-z0-9-]+$", message = "Subdomain must be lowercase alphanumeric with hyphens")
    private String subdomain;

    private String logoUrl;
    private String primaryColor;
    private String secondaryColor;

    @Email
    private String orgEmail;
    private String orgPhone;
    private String address;
    private Integer maxUsers;
    private Integer maxCourses;
    private String plan;
}
