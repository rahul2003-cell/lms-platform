package com.lms.service.impl;

import com.lms.dto.request.*;
import com.lms.dto.response.*;
import com.lms.entity.Category;
import com.lms.entity.Course;
import com.lms.entity.Lesson;
import com.lms.entity.LessonProgress;
import com.lms.entity.Module;
import com.lms.entity.Tenant;
import com.lms.entity.User;
import com.lms.enums.CourseStatus;
import com.lms.enums.Difficulty;
import com.lms.exception.*;
import com.lms.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CourseService {

    private final CourseRepository courseRepository;
    private final ModuleRepository moduleRepository;
    private final LessonRepository lessonRepository;
    private final TenantRepository tenantRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final LessonProgressRepository lessonProgressRepository;

    // ── Courses ──────────────────────────────────────────────

    public PageResponse<CourseResponse> getCoursesByTenant(Long tenantId, String search,
            String statusStr, String difficultyStr, Long categoryId, int page, int size) {
        CourseStatus status = statusStr != null ? CourseStatus.valueOf(statusStr.toUpperCase()) : null;
        Difficulty difficulty = difficultyStr != null ? Difficulty.valueOf(difficultyStr.toUpperCase()) : null;
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Course> courses = courseRepository.findByTenantWithFilter(
                tenantId, status, difficulty, categoryId, search, pageable);
        return PageResponse.of(courses.map(c -> toCourseResponse(c, null)));
    }

    public PageResponse<CourseResponse> getCoursesByInstructor(Long instructorId, String statusStr, int page, int size) {
        CourseStatus status = statusStr != null ? CourseStatus.valueOf(statusStr.toUpperCase()) : null;
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Course> courses = courseRepository.findByInstructorWithFilter(instructorId, status, pageable);
        return PageResponse.of(courses.map(c -> toCourseResponse(c, null)));
    }

    public CourseResponse getCourseById(Long id, Long studentId) {
        Course course = findCourseById(id);
        CourseResponse resp = toCourseResponse(course, studentId);
        // include modules + lessons
        List<ModuleResponse> modules = moduleRepository.findByCourseIdOrderByOrderIndexAsc(id)
                .stream().map(m -> toModuleResponse(m, studentId)).collect(Collectors.toList());
        resp.setModules(modules);
        return resp;
    }

    @Transactional
    public CourseResponse createCourse(Long tenantId, Long instructorId, CourseRequest req) {
        Tenant tenant = tenantRepository.findById(tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Tenant", tenantId));
        User instructor = userRepository.findById(instructorId)
                .orElseThrow(() -> new ResourceNotFoundException("User", instructorId));

        long courseCount = courseRepository.countByTenantId(tenantId);
        if (courseCount >= tenant.getMaxCourses()) {
            throw new BadRequestException("Maximum course limit reached for this tenant");
        }

        Category category = null;
        if (req.getCategoryId() != null) {
            category = categoryRepository.findById(req.getCategoryId()).orElse(null);
        }

        Course course = Course.builder()
                .tenant(tenant).instructor(instructor).category(category)
                .title(req.getTitle()).description(req.getDescription())
                .shortDescription(req.getShortDescription()).thumbnailUrl(req.getThumbnailUrl())
                .price(req.getPrice()).isFree(req.getIsFree() != null ? req.getIsFree() : true)
                .status(req.getStatus() != null ? req.getStatus() : CourseStatus.DRAFT)
                .difficulty(req.getDifficulty() != null ? req.getDifficulty() : Difficulty.BEGINNER)
                .durationHours(req.getDurationHours() != null ? req.getDurationHours() : 0)
                .language(req.getLanguage() != null ? req.getLanguage() : "English")
                .tags(req.getTags()).totalEnrolled(0).ratingCount(0)
                .build();
        return toCourseResponse(courseRepository.save(course), null);
    }

    @Transactional
    public CourseResponse updateCourse(Long id, CourseRequest req) {
        Course course = findCourseById(id);
        course.setTitle(req.getTitle());
        if (req.getDescription() != null) course.setDescription(req.getDescription());
        if (req.getShortDescription() != null) course.setShortDescription(req.getShortDescription());
        if (req.getThumbnailUrl() != null) course.setThumbnailUrl(req.getThumbnailUrl());
        if (req.getPrice() != null) course.setPrice(req.getPrice());
        if (req.getIsFree() != null) course.setIsFree(req.getIsFree());
        if (req.getStatus() != null) course.setStatus(req.getStatus());
        if (req.getDifficulty() != null) course.setDifficulty(req.getDifficulty());
        if (req.getDurationHours() != null) course.setDurationHours(req.getDurationHours());
        if (req.getLanguage() != null) course.setLanguage(req.getLanguage());
        if (req.getTags() != null) course.setTags(req.getTags());
        if (req.getCategoryId() != null) {
            categoryRepository.findById(req.getCategoryId()).ifPresent(course::setCategory);
        }
        return toCourseResponse(courseRepository.save(course), null);
    }

    @Transactional
    public void deleteCourse(Long id) {
        if (!courseRepository.existsById(id)) throw new ResourceNotFoundException("Course", id);
        courseRepository.deleteById(id);
    }

    // ── Modules ───────────────────────────────────────────────

    @Transactional
    public ModuleResponse createModule(Long courseId, ModuleRequest req) {
        Course course = findCourseById(courseId);
        Module module = Module.builder()
                .course(course).title(req.getTitle()).description(req.getDescription())
                .orderIndex(req.getOrderIndex() != null ? req.getOrderIndex() : 0)
                .isPublished(req.getIsPublished() != null ? req.getIsPublished() : false)
                .build();
        return toModuleResponse(moduleRepository.save(module), null);
    }

    @Transactional
    public ModuleResponse updateModule(Long id, ModuleRequest req) {
        Module module = moduleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Module", id));
        module.setTitle(req.getTitle());
        if (req.getDescription() != null) module.setDescription(req.getDescription());
        if (req.getOrderIndex() != null) module.setOrderIndex(req.getOrderIndex());
        if (req.getIsPublished() != null) module.setIsPublished(req.getIsPublished());
        return toModuleResponse(moduleRepository.save(module), null);
    }

    @Transactional
    public void deleteModule(Long id) {
        if (!moduleRepository.existsById(id)) throw new ResourceNotFoundException("Module", id);
        moduleRepository.deleteById(id);
    }

    // ── Lessons ───────────────────────────────────────────────

    @Transactional
    public LessonResponse createLesson(Long moduleId, LessonRequest req) {
        Module module = moduleRepository.findById(moduleId)
                .orElseThrow(() -> new ResourceNotFoundException("Module", moduleId));
        Lesson lesson = Lesson.builder()
                .module(module).title(req.getTitle()).content(req.getContent())
                .videoUrl(req.getVideoUrl())
                .durationMinutes(req.getDurationMinutes() != null ? req.getDurationMinutes() : 0)
                .lessonType(req.getLessonType())
                .orderIndex(req.getOrderIndex() != null ? req.getOrderIndex() : 0)
                .isPublished(req.getIsPublished() != null ? req.getIsPublished() : false)
                .isPreview(req.getIsPreview() != null ? req.getIsPreview() : false)
                .build();
        return toLessonResponse(lessonRepository.save(lesson), false);
    }

    @Transactional
    public LessonResponse updateLesson(Long id, LessonRequest req) {
        Lesson lesson = lessonRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lesson", id));
        lesson.setTitle(req.getTitle());
        if (req.getContent() != null) lesson.setContent(req.getContent());
        if (req.getVideoUrl() != null) lesson.setVideoUrl(req.getVideoUrl());
        if (req.getDurationMinutes() != null) lesson.setDurationMinutes(req.getDurationMinutes());
        if (req.getLessonType() != null) lesson.setLessonType(req.getLessonType());
        if (req.getOrderIndex() != null) lesson.setOrderIndex(req.getOrderIndex());
        if (req.getIsPublished() != null) lesson.setIsPublished(req.getIsPublished());
        if (req.getIsPreview() != null) lesson.setIsPreview(req.getIsPreview());
        return toLessonResponse(lessonRepository.save(lesson), false);
    }

    @Transactional
    public void deleteLesson(Long id) {
        if (!lessonRepository.existsById(id)) throw new ResourceNotFoundException("Lesson", id);
        lessonRepository.deleteById(id);
    }

    // ── Mappers ───────────────────────────────────────────────

    public CourseResponse toCourseResponse(Course c, Long studentId) {
        Boolean isEnrolled = null;
        Integer progress = null;
        if (studentId != null) {
            var enrollment = enrollmentRepository.findByStudentIdAndCourseId(studentId, c.getId());
            isEnrolled = enrollment.isPresent();
            progress = enrollment.map(e -> e.getProgressPercent()).orElse(0);
        }
        return CourseResponse.builder()
                .id(c.getId())
                .tenantId(c.getTenant().getId())
                .title(c.getTitle())
                .description(c.getDescription())
                .shortDescription(c.getShortDescription())
                .thumbnailUrl(c.getThumbnailUrl())
                .price(c.getPrice())
                .isFree(c.getIsFree())
                .status(c.getStatus().name())
                .difficulty(c.getDifficulty().name())
                .durationHours(c.getDurationHours())
                .language(c.getLanguage())
                .tags(c.getTags())
                .totalEnrolled(c.getTotalEnrolled())
                .ratingAvg(c.getRatingAvg())
                .ratingCount(c.getRatingCount())
                .instructor(UserResponse.builder()
                        .id(c.getInstructor().getId())
                        .fullName(c.getInstructor().getFullName())
                        .avatarUrl(c.getInstructor().getAvatarUrl())
                        .build())
                .categoryId(c.getCategory() != null ? c.getCategory().getId() : null)
                .categoryName(c.getCategory() != null ? c.getCategory().getName() : null)
                .createdAt(c.getCreatedAt())
                .updatedAt(c.getUpdatedAt())
                .isEnrolled(isEnrolled)
                .progressPercent(progress)
                .build();
    }

    private ModuleResponse toModuleResponse(Module m, Long studentId) {
        List<LessonResponse> lessons = lessonRepository.findByModuleIdOrderByOrderIndexAsc(m.getId())
                .stream().map(l -> {
                    boolean completed = false;
                    if (studentId != null) {
                        completed = lessonProgressRepository
                                .findByStudentIdAndLessonId(studentId, l.getId())
                                .map(lp -> lp.getIsCompleted()).orElse(false);
                    }
                    return toLessonResponse(l, completed);
                }).collect(Collectors.toList());

        return ModuleResponse.builder()
                .id(m.getId()).courseId(m.getCourse().getId())
                .title(m.getTitle()).description(m.getDescription())
                .orderIndex(m.getOrderIndex()).isPublished(m.getIsPublished())
                .lessons(lessons).build();
    }

    private LessonResponse toLessonResponse(Lesson l, boolean completed) {
        return LessonResponse.builder()
                .id(l.getId()).moduleId(l.getModule().getId())
                .title(l.getTitle()).content(l.getContent())
                .videoUrl(l.getVideoUrl()).durationMinutes(l.getDurationMinutes())
                .lessonType(l.getLessonType().name()).orderIndex(l.getOrderIndex())
                .isPublished(l.getIsPublished()).isPreview(l.getIsPreview())
                .isCompleted(completed).build();
    }

    private Course findCourseById(Long id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course", id));
    }
}
