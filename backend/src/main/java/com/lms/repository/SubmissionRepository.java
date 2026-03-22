package com.lms.repository;

import com.lms.entity.Submission;
import com.lms.enums.SubmissionStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface SubmissionRepository extends JpaRepository<Submission, Long> {
    Optional<Submission> findByAssignmentIdAndStudentId(Long assignmentId, Long studentId);
    Page<Submission> findByAssignmentId(Long assignmentId, Pageable pageable);
    Page<Submission> findByStudentId(Long studentId, Pageable pageable);

    @Query("SELECT COUNT(s) FROM Submission s WHERE s.assignment.course.instructor.id = :instructorId AND s.status = :status")
    long countPendingGradingByInstructor(@Param("instructorId") Long instructorId,
                                          @Param("status") SubmissionStatus status);

    @Query("SELECT AVG(s.score) FROM Submission s WHERE s.assignment.id = :assignmentId AND s.score IS NOT NULL")
    Double avgScoreByAssignment(@Param("assignmentId") Long assignmentId);
}
