package com.lms.controller;

import com.lms.dto.request.RatingRequest;
import com.lms.dto.response.*;
import com.lms.security.UserDetailsImpl;
import com.lms.service.impl.RatingService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/ratings")
@RequiredArgsConstructor
@Tag(name = "Ratings")
public class RatingController {

    private final RatingService ratingService;

    @GetMapping("/course/{courseId}")
    public ResponseEntity<PageResponse<RatingResponse>> getCourseRatings(
            @PathVariable Long courseId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ratingService.getCourseRatings(courseId, page, size));
    }

    @PostMapping("/course/{courseId}")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<RatingResponse> rateCourse(
            @PathVariable Long courseId,
            @AuthenticationPrincipal UserDetailsImpl currentUser,
            @Valid @RequestBody RatingRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ratingService.rateCourse(courseId, currentUser.getId(), req));
    }
}
