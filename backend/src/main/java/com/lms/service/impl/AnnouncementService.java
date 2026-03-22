package com.lms.service.impl;

import com.lms.dto.request.AnnouncementRequest;
import com.lms.dto.response.AnnouncementResponse;
import com.lms.dto.response.PageResponse;
import com.lms.entity.*;
import com.lms.exception.ResourceNotFoundException;
import com.lms.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AnnouncementService {

    private final AnnouncementRepository announcementRepository;
    private final TenantRepository tenantRepository;
    private final UserRepository userRepository;
    private final CourseRepository courseRepository;

    public PageResponse<AnnouncementResponse> getByTenant(Long tenantId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<Announcement> results = announcementRepository
                .findByTenantIdOrderByCreatedAtDesc(tenantId, pageable);
        return PageResponse.of(results.map(this::toResponse));
    }

    @Transactional
    public AnnouncementResponse create(Long tenantId, Long authorId, AnnouncementRequest req) {
        Tenant tenant = tenantRepository.findById(tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Tenant", tenantId));
        User author = userRepository.findById(authorId)
                .orElseThrow(() -> new ResourceNotFoundException("User", authorId));
        Course course = null;
        if (req.getCourseId() != null) {
            course = courseRepository.findById(req.getCourseId()).orElse(null);
        }
        Announcement ann = Announcement.builder()
                .tenant(tenant).author(author).course(course)
                .title(req.getTitle()).content(req.getContent())
                .build();
        return toResponse(announcementRepository.save(ann));
    }

    @Transactional
    public void delete(Long id) {
        if (!announcementRepository.existsById(id))
            throw new ResourceNotFoundException("Announcement", id);
        announcementRepository.deleteById(id);
    }

    private AnnouncementResponse toResponse(Announcement a) {
        return AnnouncementResponse.builder()
                .id(a.getId()).tenantId(a.getTenant().getId())
                .courseId(a.getCourse() != null ? a.getCourse().getId() : null)
                .courseTitle(a.getCourse() != null ? a.getCourse().getTitle() : null)
                .authorName(a.getAuthor().getFullName())
                .title(a.getTitle()).content(a.getContent())
                .createdAt(a.getCreatedAt())
                .build();
    }
}
