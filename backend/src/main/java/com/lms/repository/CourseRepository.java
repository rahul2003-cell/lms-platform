package com.lms.repository;

import com.lms.entity.Course;
import com.lms.enums.CourseStatus;
import com.lms.enums.Difficulty;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CourseRepository extends JpaRepository<Course, Long> {

    long countByTenantId(Long tenantId);

    long countByTenantIdAndStatus(Long tenantId, CourseStatus status);

    @Query("SELECT c FROM Course c WHERE c.tenant.id = :tenantId AND " +
           "(:status IS NULL OR c.status = :status) AND " +
           "(:difficulty IS NULL OR c.difficulty = :difficulty) AND " +
           "(:categoryId IS NULL OR c.category.id = :categoryId) AND " +
           "(:search IS NULL OR LOWER(c.title) LIKE LOWER(CONCAT('%',:search,'%')) " +
           "OR LOWER(c.shortDescription) LIKE LOWER(CONCAT('%',:search,'%')))")
    Page<Course> findByTenantWithFilter(@Param("tenantId") Long tenantId,
                                        @Param("status") CourseStatus status,
                                        @Param("difficulty") Difficulty difficulty,
                                        @Param("categoryId") Long categoryId,
                                        @Param("search") String search,
                                        Pageable pageable);

    @Query("SELECT c FROM Course c WHERE c.instructor.id = :instructorId AND " +
           "(:status IS NULL OR c.status = :status)")
    Page<Course> findByInstructorWithFilter(@Param("instructorId") Long instructorId,
                                             @Param("status") CourseStatus status,
                                             Pageable pageable);
}
