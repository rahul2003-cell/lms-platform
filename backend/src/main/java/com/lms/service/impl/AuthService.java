package com.lms.service.impl;

import com.lms.dto.request.LoginRequest;
import com.lms.dto.request.RegisterRequest;
import com.lms.dto.response.AuthResponse;
import com.lms.dto.response.UserResponse;
import com.lms.entity.Tenant;
import com.lms.entity.User;
import com.lms.enums.Role;
import com.lms.exception.BadRequestException;
import com.lms.exception.ResourceNotFoundException;
import com.lms.repository.TenantRepository;
import com.lms.repository.UserRepository;
import com.lms.security.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final TenantRepository tenantRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;

    @Transactional
    public AuthResponse login(LoginRequest req) {
        User user;

        if (req.getTenantId() == null) {
            user = userRepository.findByEmailAndTenantIsNull(req.getEmail())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.UNAUTHORIZED, "Invalid email or password"));
        } else {
            user = userRepository.findByEmailAndTenantId(req.getEmail(), req.getTenantId())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.UNAUTHORIZED, "Invalid email or password"));
        }

        if (!user.getIsActive()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account is inactive");
        }

        if (!passwordEncoder.matches(req.getPassword(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }

        String accessToken = jwtUtils.generateAccessToken(
                user.getEmail(),
                user.getTenant() != null ? user.getTenant().getId() : null,
                user.getRole().name());
        String refreshToken = jwtUtils.generateRefreshToken(user.getEmail());

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .tokenType("Bearer")
                .user(mapUserToResponse(user))
                .build();
    }

    @Transactional
    public UserResponse register(RegisterRequest req) {
        Tenant tenant = null;
        if (req.getTenantId() != null) {
            tenant = tenantRepository.findById(req.getTenantId())
                    .orElseThrow(() -> new ResourceNotFoundException("Tenant", req.getTenantId()));
            if (userRepository.existsByEmailAndTenantId(req.getEmail(), req.getTenantId())) {
                throw new BadRequestException("Email already registered in this organization");
            }
        }

        User user = User.builder()
                .tenant(tenant)
                .email(req.getEmail())
                .passwordHash(passwordEncoder.encode(req.getPassword()))
                .firstName(req.getFirstName())
                .lastName(req.getLastName())
                .role(req.getRole() != null ? req.getRole() : Role.STUDENT)
                .phone(req.getPhone())
                .bio(req.getBio())
                .isActive(true)
                .emailVerified(false)
                .build();

        return mapUserToResponse(userRepository.save(user));
    }

    public UserResponse mapUserToResponse(User u) {
        return UserResponse.builder()
                .id(u.getId())
                .tenantId(u.getTenant() != null ? u.getTenant().getId() : null)
                .email(u.getEmail())
                .firstName(u.getFirstName())
                .lastName(u.getLastName())
                .fullName(u.getFullName())
                .role(u.getRole().name())
                .avatarUrl(u.getAvatarUrl())
                .bio(u.getBio())
                .phone(u.getPhone())
                .isActive(u.getIsActive())
                .emailVerified(u.getEmailVerified())
                .createdAt(u.getCreatedAt())
                .lastLogin(u.getLastLogin())
                .build();
    }
}
