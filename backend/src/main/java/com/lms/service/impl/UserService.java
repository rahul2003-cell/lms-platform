package com.lms.service.impl;

import com.lms.dto.request.RegisterRequest;
import com.lms.dto.response.PageResponse;
import com.lms.dto.response.UserResponse;
import com.lms.entity.Tenant;
import com.lms.entity.User;
import com.lms.enums.Role;
import com.lms.exception.BadRequestException;
import com.lms.exception.ResourceNotFoundException;
import com.lms.repository.TenantRepository;
import com.lms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final TenantRepository tenantRepository;
    private final PasswordEncoder passwordEncoder;

    public PageResponse<UserResponse> getUsersByTenant(Long tenantId, String roleStr, String search, int page, int size) {
        Role role = roleStr != null ? Role.valueOf(roleStr.toUpperCase()) : null;
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<User> users = userRepository.findByTenantWithFilter(tenantId, role, search, pageable);
        return PageResponse.of(users.map(this::toResponse));
    }

    public UserResponse getUserById(Long id) {
        return toResponse(findById(id));
    }

    @Transactional
    public UserResponse createUser(Long tenantId, RegisterRequest req) {
        Tenant tenant = tenantRepository.findById(tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Tenant", tenantId));

        if (userRepository.existsByEmailAndTenantId(req.getEmail(), tenantId)) {
            throw new BadRequestException("Email already registered in this organization");
        }

        long currentCount = userRepository.countByTenantId(tenantId);
        if (currentCount >= tenant.getMaxUsers()) {
            throw new BadRequestException("Maximum user limit (" + tenant.getMaxUsers() + ") reached for this tenant");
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

        return toResponse(userRepository.save(user));
    }

    @Transactional
    public UserResponse updateUser(Long id, RegisterRequest req) {
        User user = findById(id);
        user.setFirstName(req.getFirstName());
        user.setLastName(req.getLastName());
        if (req.getPhone() != null) user.setPhone(req.getPhone());
        if (req.getBio() != null) user.setBio(req.getBio());
        if (req.getRole() != null) user.setRole(req.getRole());
        if (req.getPassword() != null && !req.getPassword().isBlank()) {
            user.setPasswordHash(passwordEncoder.encode(req.getPassword()));
        }
        return toResponse(userRepository.save(user));
    }

    @Transactional
    public void toggleActive(Long id) {
        User user = findById(id);
        user.setIsActive(!user.getIsActive());
        userRepository.save(user);
    }

    @Transactional
    public void deleteUser(Long id) {
        if (!userRepository.existsById(id)) throw new ResourceNotFoundException("User", id);
        userRepository.deleteById(id);
    }

    private User findById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", id));
    }

    public UserResponse toResponse(User u) {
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
