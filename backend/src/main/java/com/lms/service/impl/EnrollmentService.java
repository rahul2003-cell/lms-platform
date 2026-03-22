package com.lms.service.impl;

import com.lms.dto.response.CourseResponse;
import com.lms.dto.response.PageResponse;
import com.lms.entity.*;
import com.lms.enums.EnrollmentStatus;
import com.lms.exception.*;
import com.lms.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class EnrollmentService {

    private final EnrollmentRepository enrollmentRepository;
    private final CourseRepository courseRepository;
    private final UserRepository userRepository;
    private final LessonRepository lessonRepository;
    private final LessonProgressRepository lessonProgressRepository;
    private final CourseService courseService;

    @Transactional
    public void enroll(Long studentId, Long courseId) {
        if (enrollmentRepository.existsByStudentIdAndCourseId(studentId, courseId)) {
            throw new BadRequestException("Already enrolled in this course");
        }
        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("User", studentId));
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course", courseId));

        if (course.getStatus() != com.lms.enums.CourseStatus.PUBLISHED) {
            throw new BadRequestException("Course is not available for enrollment");
        }

        Enrollment enrollment = Enrollment.builder()
                .student(student).course(course)
                .enrolledAt(LocalDateTime.now())
                .progressPercent(0)
                .status(EnrollmentStatus.ACTIVE)
                .certificateIssued(false)
                .build();
        enrollmentRepository.save(enrollment);

        course.setTotalEnrolled(course.getTotalEnrolled() + 1);
        courseRepository.save(course);
    }

    @Transactional
    public void unenroll(Long studentId, Long courseId) {
        Enrollment enrollment = enrollmentRepository.findByStudentIdAndCourseId(studentId, courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Enrollment not found"));
        enrollment.setStatus(EnrollmentStatus.DROPPED);
        enrollmentRepository.save(enrollment);

        Course course = enrollment.getCourse();
        if (course.getTotalEnrolled() > 0) {
            course.setTotalEnrolled(course.getTotalEnrolled() - 1);
            courseRepository.save(course);
        }
    }

    public PageResponse<CourseResponse> getMyEnrollments(Long studentId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("enrolledAt").descending());
        Page<Enrollment> enrollments = enrollmentRepository.findByStudentId(studentId, pageable);
        return PageResponse.of(enrollments.map(e -> courseService.toCourseResponse(e.getCourse(), studentId)));
    }

    @Transactional
    public int markLessonComplete(Long studentId, Long lessonId) {
        Lesson lesson = lessonRepository.findById(lessonId)
                .orElseThrow(() -> new ResourceNotFoundException("Lesson", lessonId));

        Long courseId = lesson.getModule().getCourse().getId();

        // Verify enrolled
        Enrollment enrollment = enrollmentRepository.findByStudentIdAndCourseId(studentId, courseId)
                .orElseThrow(() -> new BadRequestException("Not enrolled in this course"));

        // Upsert progress
        LessonProgress lp = lessonProgressRepository
                .findByStudentIdAndLessonId(studentId, lessonId)
                .orElse(LessonProgress.builder()
                        .student(userRepository.getReferenceById(studentId))
                        .lesson(lesson).build());
        lp.setIsCompleted(true);
        lp.setCompletedAt(LocalDateTime.now());
        lessonProgressRepository.save(lp);

        // Recalculate course progress
        long totalLessons = lessonRepository.countByCourseId(courseId);
        long completedLessons = lessonProgressRepository.countCompletedByStudentAndCourse(studentId, courseId);
        int progress = totalLessons > 0 ? (int) ((completedLessons * 100) / totalLessons) : 0;

        enrollment.setProgressPercent(progress);
        if (progress == 100) {
            enrollment.setStatus(EnrollmentStatus.COMPLETED);
            enrollment.setCompletedAt(LocalDateTime.now());
        }
        enrollmentRepository.save(enrollment);
        return progress;
    }
}
