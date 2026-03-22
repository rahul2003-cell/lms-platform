package com.lms.repository;

import com.lms.entity.Announcement;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AnnouncementRepository extends JpaRepository<Announcement, Long> {
    Page<Announcement> findByTenantIdOrderByCreatedAtDesc(Long tenantId, Pageable pageable);
    Page<Announcement> findByTenantIdAndCourseIdOrderByCreatedAtDesc(Long tenantId, Long courseId, Pageable pageable);
}
