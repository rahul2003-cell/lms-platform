package com.lms.dto.response;

import lombok.*;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class UserResponse {
    private Long id;
    private Long tenantId;
    private String email;
    private String firstName;
    private String lastName;
    private String fullName;
    private String role;
    private String avatarUrl;
    private String bio;
    private String phone;
    private Boolean isActive;
    private Boolean emailVerified;
    private LocalDateTime createdAt;
    private LocalDateTime lastLogin;
}
