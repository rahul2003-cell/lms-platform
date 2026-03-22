package com.lms.dto.response;

import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class AnalyticsResponse {
    private Long totalUsers;
    private Long totalStudents;
    private Long totalInstructors;
    private Long totalAdmins;
    private Long totalCourses;
    private Long publishedCourses;
    private Long draftCourses;
    private Long totalEnrollments;
    private Long activeEnrollments;
    private Long completedEnrollments;
    private Long pendingSubmissions;
}
