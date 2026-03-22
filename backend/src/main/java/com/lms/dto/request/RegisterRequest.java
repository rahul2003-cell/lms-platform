package com.lms.dto.request;

import com.lms.enums.Role;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class RegisterRequest {
    @NotBlank @Email
    private String email;

    @NotBlank @Size(min = 6)
    private String password;

    @NotBlank
    private String firstName;

    @NotBlank
    private String lastName;

    private Role role = Role.STUDENT;

    private Long tenantId;

    private String phone;
    private String bio;
}
