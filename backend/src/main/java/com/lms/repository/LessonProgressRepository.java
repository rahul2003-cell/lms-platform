package com.lms.repository;

import com.lms.entity.LessonProgress;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface LessonProgressRepository extends JpaRepository<LessonProgress, Long> {
    Optional<LessonProgress> findByStudentIdAndLessonId(Long studentId, Long lessonId);

    @Query("SELECT lp FROM LessonProgress lp WHERE lp.student.id = :studentId " +
           "AND lp.lesson.module.course.id = :courseId")
    List<LessonProgress> findByStudentAndCourse(@Param("studentId") Long studentId,
                                                 @Param("courseId") Long courseId);

    @Query("SELECT COUNT(lp) FROM LessonProgress lp WHERE lp.student.id = :studentId " +
           "AND lp.lesson.module.course.id = :courseId AND lp.isCompleted = true")
    long countCompletedByStudentAndCourse(@Param("studentId") Long studentId,
                                           @Param("courseId") Long courseId);
}
