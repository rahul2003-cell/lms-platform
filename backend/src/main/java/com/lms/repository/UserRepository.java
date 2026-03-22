package com.lms.repository;

import com.lms.entity.User;
import com.lms.enums.Role;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmailAndTenantId(String email, Long tenantId);

    Optional<User> findByEmailAndTenantIsNull(String email);

    boolean existsByEmailAndTenantId(String email, Long tenantId);

    long countByTenantId(Long tenantId);

    long countByTenantIdAndRole(Long tenantId, Role role);

    @Query("SELECT u FROM User u WHERE u.tenant.id = :tenantId AND " +
           "(:role IS NULL OR u.role = :role) AND " +
           "(:search IS NULL OR LOWER(u.firstName) LIKE LOWER(CONCAT('%',:search,'%')) " +
           "OR LOWER(u.lastName) LIKE LOWER(CONCAT('%',:search,'%')) " +
           "OR LOWER(u.email) LIKE LOWER(CONCAT('%',:search,'%')))")
    Page<User> findByTenantWithFilter(@Param("tenantId") Long tenantId,
                                      @Param("role") Role role,
                                      @Param("search") String search,
                                      Pageable pageable);
}
