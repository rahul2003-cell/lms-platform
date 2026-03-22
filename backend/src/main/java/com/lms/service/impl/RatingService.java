package com.lms.service.impl;

import com.lms.dto.request.RatingRequest;
import com.lms.dto.response.PageResponse;
import com.lms.dto.response.RatingResponse;
import com.lms.dto.response.UserResponse;
import com.lms.entity.*;
import com.lms.exception.BadRequestException;
import com.lms.exception.ResourceNotFoundException;
import com.lms.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
@RequiredArgsConstructor
public class RatingService {

    private final CourseRatingRepository ratingRepository;
    private final CourseRepository courseRepository;
    private final UserRepository userRepository;
    private final EnrollmentRepository enrollmentRepository;

    public PageResponse<RatingResponse> getCourseRatings(Long courseId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<CourseRating> ratings = ratingRepository.findByCourseId(courseId, pageable);
        return PageResponse.of(ratings.map(this::toResponse));
    }

    @Transactional
    public RatingResponse rateCourse(Long courseId, Long studentId, RatingRequest req) {
        if (!enrollmentRepository.existsByStudentIdAndCourseId(studentId, courseId)) {
            throw new BadRequestException("You must be enrolled in the course to rate it");
        }
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course", courseId));

        // Upsert rating
        CourseRating rating = ratingRepository
                .findByCourseIdAndStudentId(courseId, studentId)
                .orElse(CourseRating.builder()
                        .course(course)
                        .student(userRepository.getReferenceById(studentId))
                        .build());
        rating.setRating(req.getRating());
        rating.setReview(req.getReview());
        ratingRepository.save(rating);

        // Recalculate avg
        Double avg = ratingRepository.avgRatingByCourse(courseId);
        long count = ratingRepository.countByCourseId(courseId);
        course.setRatingAvg(avg != null
                ? BigDecimal.valueOf(avg).setScale(2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO);
        course.setRatingCount((int) count);
        courseRepository.save(course);

        return toResponse(rating);
    }

    private RatingResponse toResponse(CourseRating r) {
        User s = r.getStudent();
        return RatingResponse.builder()
                .id(r.getId()).courseId(r.getCourse().getId())
                .student(UserResponse.builder()
                        .id(s.getId()).fullName(s.getFullName())
                        .avatarUrl(s.getAvatarUrl()).build())
                .rating(r.getRating()).review(r.getReview())
                .createdAt(r.getCreatedAt()).build();
    }
}
