package com.lms.controller;

import com.lms.dto.request.*;
import com.lms.dto.response.*;
import com.lms.security.UserDetailsImpl;
import com.lms.service.impl.AssignmentService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/assignments")
@RequiredArgsConstructor
@Tag(name = "Assignments & Submissions")
public class AssignmentController {

    private final AssignmentService assignmentService;

    @GetMapping("/course/{courseId}")
    public ResponseEntity<List<AssignmentResponse>> getByCourse(
            @PathVariable Long courseId,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        Long studentId = "STUDENT".equals(currentUser.getRole()) ? currentUser.getId() : null;
        return ResponseEntity.ok(assignmentService.getAssignmentsByCourse(courseId, studentId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<AssignmentResponse> getById(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetailsImpl currentUser) {
        Long studentId = "STUDENT".equals(currentUser.getRole()) ? currentUser.getId() : null;
        return ResponseEntity.ok(assignmentService.getAssignmentById(id, studentId));
    }

    @PostMapping("/lesson/{lessonId}")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<AssignmentResponse> create(
            @PathVariable Long lessonId,
            @Valid @RequestBody AssignmentRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(assignmentService.createAssignment(lessonId, req));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<AssignmentResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody AssignmentRequest req) {
        return ResponseEntity.ok(assignmentService.updateAssignment(id, req));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        assignmentService.deleteAssignment(id);
        return ResponseEntity.noContent().build();
    }

    // ── Submissions ───────────────────────────────────────────

    @GetMapping("/{id}/submissions")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<PageResponse<SubmissionResponse>> getSubmissions(
            @PathVariable Long id,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(assignmentService.getSubmissionsByAssignment(id, page, size));
    }

    @GetMapping("/submissions/my")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<PageResponse<SubmissionResponse>> getMySubmissions(
            @AuthenticationPrincipal UserDetailsImpl currentUser,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(assignmentService.getMySubmissions(currentUser.getId(), page, size));
    }

    @PostMapping("/{id}/submit")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<SubmissionResponse> submit(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetailsImpl currentUser,
            @RequestBody SubmissionRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(assignmentService.submitAssignment(id, currentUser.getId(), req));
    }

    @PatchMapping("/submissions/{submissionId}/grade")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<SubmissionResponse> grade(
            @PathVariable Long submissionId,
            @AuthenticationPrincipal UserDetailsImpl currentUser,
            @Valid @RequestBody GradeRequest req) {
        return ResponseEntity.ok(assignmentService.gradeSubmission(submissionId, currentUser.getId(), req));
    }
}
