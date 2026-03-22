package com.lms.controller;

import com.lms.dto.response.*;
import com.lms.security.UserDetailsImpl;
import com.lms.service.impl.EnrollmentService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/enrollments")
@RequiredArgsConstructor
@Tag(name = "Enrollments")
public class EnrollmentController {

    private final EnrollmentService enrollmentService;

    @PostMapping("/{courseId}")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<Void> enroll(
            @PathVariable Long courseId,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        enrollmentService.enroll(currentUser.getId(), courseId);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{courseId}")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<Void> unenroll(
            @PathVariable Long courseId,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        enrollmentService.unenroll(currentUser.getId(), courseId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<PageResponse<CourseResponse>> getMyEnrollments(
            @AuthenticationPrincipal UserDetailsImpl currentUser,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        return ResponseEntity.ok(enrollmentService.getMyEnrollments(currentUser.getId(), page, size));
    }

    @PostMapping("/lessons/{lessonId}/complete")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<Map<String, Integer>> completeLesson(
            @PathVariable Long lessonId,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        int progress = enrollmentService.markLessonComplete(currentUser.getId(), lessonId);
        return ResponseEntity.ok(Map.of("progressPercent", progress));
    }
}
