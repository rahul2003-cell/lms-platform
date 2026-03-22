package com.lms.controller;

import com.lms.dto.request.*;
import com.lms.dto.response.*;
import com.lms.security.UserDetailsImpl;
import com.lms.service.impl.CourseService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/courses")
@RequiredArgsConstructor
@Tag(name = "Courses")
public class CourseController {

    private final CourseService courseService;

    // ── Courses ────────────────────────────────────────────────

    @GetMapping
    public ResponseEntity<PageResponse<CourseResponse>> getAllCourses(
            @AuthenticationPrincipal UserDetailsImpl currentUser,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String difficulty,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        return ResponseEntity.ok(courseService.getCoursesByTenant(
                currentUser.getTenantId(), search, status, difficulty, categoryId, page, size));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('INSTRUCTOR')")
    public ResponseEntity<PageResponse<CourseResponse>> getMyCourses(
            @AuthenticationPrincipal UserDetailsImpl currentUser,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        return ResponseEntity.ok(courseService.getCoursesByInstructor(currentUser.getId(), status, page, size));
    }

    @GetMapping("/{id}")
    public ResponseEntity<CourseResponse> getCourse(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        Long studentId = "STUDENT".equals(currentUser.getRole()) ? currentUser.getId() : null;
        return ResponseEntity.ok(courseService.getCourseById(id, studentId));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<CourseResponse> createCourse(
            @Valid @RequestBody CourseRequest req,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(courseService.createCourse(currentUser.getTenantId(), currentUser.getId(), req));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<CourseResponse> updateCourse(@PathVariable Long id, @Valid @RequestBody CourseRequest req) {
        return ResponseEntity.ok(courseService.updateCourse(id, req));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<Void> deleteCourse(@PathVariable Long id) {
        courseService.deleteCourse(id);
        return ResponseEntity.noContent().build();
    }

    // ── Modules ────────────────────────────────────────────────

    @PostMapping("/{courseId}/modules")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ModuleResponse> createModule(
            @PathVariable Long courseId, @Valid @RequestBody ModuleRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(courseService.createModule(courseId, req));
    }

    @PutMapping("/modules/{moduleId}")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<ModuleResponse> updateModule(
            @PathVariable Long moduleId, @Valid @RequestBody ModuleRequest req) {
        return ResponseEntity.ok(courseService.updateModule(moduleId, req));
    }

    @DeleteMapping("/modules/{moduleId}")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<Void> deleteModule(@PathVariable Long moduleId) {
        courseService.deleteModule(moduleId);
        return ResponseEntity.noContent().build();
    }

    // ── Lessons ────────────────────────────────────────────────

    @PostMapping("/modules/{moduleId}/lessons")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<LessonResponse> createLesson(
            @PathVariable Long moduleId, @Valid @RequestBody LessonRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(courseService.createLesson(moduleId, req));
    }

    @PutMapping("/lessons/{lessonId}")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<LessonResponse> updateLesson(
            @PathVariable Long lessonId, @Valid @RequestBody LessonRequest req) {
        return ResponseEntity.ok(courseService.updateLesson(lessonId, req));
    }

    @DeleteMapping("/lessons/{lessonId}")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<Void> deleteLesson(@PathVariable Long lessonId) {
        courseService.deleteLesson(lessonId);
        return ResponseEntity.noContent().build();
    }
}
