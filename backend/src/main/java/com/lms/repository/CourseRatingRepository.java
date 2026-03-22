package com.lms.repository;

import com.lms.entity.CourseRating;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface CourseRatingRepository extends JpaRepository<CourseRating, Long> {
    Optional<CourseRating> findByCourseIdAndStudentId(Long courseId, Long studentId);
    boolean existsByCourseIdAndStudentId(Long courseId, Long studentId);
    Page<CourseRating> findByCourseId(Long courseId, Pageable pageable);

    @Query("SELECT AVG(r.rating) FROM CourseRating r WHERE r.course.id = :courseId")
    Double avgRatingByCourse(@Param("courseId") Long courseId);

    @Query("SELECT COUNT(r) FROM CourseRating r WHERE r.course.id = :courseId")
    long countByCourseId(@Param("courseId") Long courseId);
}
