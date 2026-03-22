package com.lms.repository;

import com.lms.entity.Assignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface AssignmentRepository extends JpaRepository<Assignment, Long> {
    List<Assignment> findByLessonId(Long lessonId);
    List<Assignment> findByCourseId(Long courseId);

    @Query("SELECT a FROM Assignment a WHERE a.course.id = :courseId ORDER BY a.dueDate ASC")
    List<Assignment> findByCourseIdOrderByDueDate(@Param("courseId") Long courseId);
}
