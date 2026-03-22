package com.lms.service.impl;

import com.lms.dto.request.*;
import com.lms.dto.response.*;
import com.lms.entity.*;
import com.lms.enums.SubmissionStatus;
import com.lms.exception.*;
import com.lms.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AssignmentService {

    private final AssignmentRepository assignmentRepository;
    private final SubmissionRepository submissionRepository;
    private final LessonRepository lessonRepository;
    private final CourseRepository courseRepository;
    private final UserRepository userRepository;

    // ── Assignments ───────────────────────────────────────────

    public List<AssignmentResponse> getAssignmentsByCourse(Long courseId, Long studentId) {
        return assignmentRepository.findByCourseIdOrderByDueDate(courseId).stream()
                .map(a -> toAssignmentResponse(a, studentId))
                .collect(Collectors.toList());
    }

    public AssignmentResponse getAssignmentById(Long id, Long studentId) {
        Assignment a = findById(id);
        return toAssignmentResponse(a, studentId);
    }

    @Transactional
    public AssignmentResponse createAssignment(Long lessonId, AssignmentRequest req) {
        Lesson lesson = lessonRepository.findById(lessonId)
                .orElseThrow(() -> new ResourceNotFoundException("Lesson", lessonId));
        Assignment assignment = Assignment.builder()
                .lesson(lesson)
                .course(lesson.getModule().getCourse())
                .title(req.getTitle())
                .description(req.getDescription())
                .instructions(req.getInstructions())
                .maxScore(req.getMaxScore() != null ? req.getMaxScore() : 100)
                .dueDate(req.getDueDate())
                .allowLateSubmission(req.getAllowLateSubmission() != null ? req.getAllowLateSubmission() : true)
                .build();
        return toAssignmentResponse(assignmentRepository.save(assignment), null);
    }

    @Transactional
    public AssignmentResponse updateAssignment(Long id, AssignmentRequest req) {
        Assignment a = findById(id);
        a.setTitle(req.getTitle());
        if (req.getDescription() != null) a.setDescription(req.getDescription());
        if (req.getInstructions() != null) a.setInstructions(req.getInstructions());
        if (req.getMaxScore() != null) a.setMaxScore(req.getMaxScore());
        if (req.getDueDate() != null) a.setDueDate(req.getDueDate());
        if (req.getAllowLateSubmission() != null) a.setAllowLateSubmission(req.getAllowLateSubmission());
        return toAssignmentResponse(assignmentRepository.save(a), null);
    }

    @Transactional
    public void deleteAssignment(Long id) {
        if (!assignmentRepository.existsById(id)) throw new ResourceNotFoundException("Assignment", id);
        assignmentRepository.deleteById(id);
    }

    // ── Submissions ───────────────────────────────────────────

    public PageResponse<SubmissionResponse> getSubmissionsByAssignment(Long assignmentId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("submittedAt").descending());
        Page<Submission> subs = submissionRepository.findByAssignmentId(assignmentId, pageable);
        return PageResponse.of(subs.map(this::toSubmissionResponse));
    }

    public PageResponse<SubmissionResponse> getMySubmissions(Long studentId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("submittedAt").descending());
        Page<Submission> subs = submissionRepository.findByStudentId(studentId, pageable);
        return PageResponse.of(subs.map(this::toSubmissionResponse));
    }

    @Transactional
    public SubmissionResponse submitAssignment(Long assignmentId, Long studentId, SubmissionRequest req) {
        Assignment assignment = findById(assignmentId);
        boolean isLate = assignment.getDueDate() != null &&
                LocalDateTime.now().isAfter(assignment.getDueDate());

        if (isLate && !assignment.getAllowLateSubmission()) {
            throw new BadRequestException("Late submissions are not allowed for this assignment");
        }

        Submission sub = submissionRepository
                .findByAssignmentIdAndStudentId(assignmentId, studentId)
                .orElse(Submission.builder()
                        .assignment(assignment)
                        .student(userRepository.getReferenceById(studentId))
                        .build());

        sub.setContent(req.getContent());
        sub.setFileUrl(req.getFileUrl());
        sub.setSubmittedAt(LocalDateTime.now());
        sub.setStatus(SubmissionStatus.SUBMITTED);
        sub.setIsLate(isLate);

        return toSubmissionResponse(submissionRepository.save(sub));
    }

    @Transactional
    public SubmissionResponse gradeSubmission(Long submissionId, Long graderId, GradeRequest req) {
        Submission sub = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new ResourceNotFoundException("Submission", submissionId));

        int maxScore = sub.getAssignment().getMaxScore();
        if (req.getScore() > maxScore) {
            throw new BadRequestException("Score cannot exceed max score of " + maxScore);
        }

        sub.setScore(req.getScore());
        sub.setFeedback(req.getFeedback());
        sub.setGradedAt(LocalDateTime.now());
        sub.setGradedBy(userRepository.getReferenceById(graderId));
        sub.setStatus(SubmissionStatus.GRADED);

        return toSubmissionResponse(submissionRepository.save(sub));
    }

    // ── Mappers ───────────────────────────────────────────────

    private AssignmentResponse toAssignmentResponse(Assignment a, Long studentId) {
        SubmissionResponse mySubmission = null;
        if (studentId != null) {
            mySubmission = submissionRepository
                    .findByAssignmentIdAndStudentId(a.getId(), studentId)
                    .map(this::toSubmissionResponse).orElse(null);
        }
        return AssignmentResponse.builder()
                .id(a.getId()).lessonId(a.getLesson().getId())
                .courseId(a.getCourse().getId()).title(a.getTitle())
                .description(a.getDescription()).instructions(a.getInstructions())
                .maxScore(a.getMaxScore()).dueDate(a.getDueDate())
                .allowLateSubmission(a.getAllowLateSubmission())
                .createdAt(a.getCreatedAt()).mySubmission(mySubmission)
                .build();
    }

    private SubmissionResponse toSubmissionResponse(Submission s) {
        User student = s.getStudent();
        return SubmissionResponse.builder()
                .id(s.getId()).assignmentId(s.getAssignment().getId())
                .assignmentTitle(s.getAssignment().getTitle())
                .student(UserResponse.builder()
                        .id(student.getId()).fullName(student.getFullName())
                        .email(student.getEmail()).avatarUrl(student.getAvatarUrl()).build())
                .content(s.getContent()).fileUrl(s.getFileUrl())
                .submittedAt(s.getSubmittedAt()).score(s.getScore())
                .maxScore(s.getAssignment().getMaxScore())
                .feedback(s.getFeedback()).gradedAt(s.getGradedAt())
                .gradedByName(s.getGradedBy() != null ? s.getGradedBy().getFullName() : null)
                .status(s.getStatus().name()).isLate(s.getIsLate())
                .build();
    }

    private Assignment findById(Long id) {
        return assignmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Assignment", id));
    }
}
