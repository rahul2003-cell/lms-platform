USE lms_platform;

-- BCrypt hash for "password123"
SET @pwd = '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/lfBNVFDMPq/pJv7Oe';

-- Update existing users
UPDATE users SET password_hash = @pwd WHERE email IN ('superadmin@lms.com','admin@acme.com');

-- Add instructor
INSERT IGNORE INTO users (tenant_id, email, password_hash, first_name, last_name, role, is_active, email_verified)
VALUES (1, 'inst@acme.com', @pwd, 'Sarah', 'Lee', 'INSTRUCTOR', 1, 1);

-- Add student
INSERT IGNORE INTO users (tenant_id, email, password_hash, first_name, last_name, role, is_active, email_verified)
VALUES (1, 'student@acme.com', @pwd, 'Alex', 'Kim', 'STUDENT', 1, 1);

-- Add a sample category
INSERT IGNORE INTO categories (tenant_id, name, description, icon)
VALUES (1, 'Programming', 'Software development courses', 'code');

-- Add a sample published course (instructor id = 3 which is inst@acme.com)
INSERT IGNORE INTO courses (tenant_id, instructor_id, category_id, title, short_description, description, status, difficulty, duration_hours, language, is_free, total_enrolled, rating_avg, rating_count)
VALUES (1, 3, 1, 'Introduction to React', 
  'Learn React from scratch',
  'A comprehensive guide to building modern React applications. Covers components, hooks, state management and more.',
  'PUBLISHED', 'BEGINNER', 12, 'English', 1, 0, 0.00, 0);

-- Add a module to the course
INSERT IGNORE INTO modules (course_id, title, description, order_index, is_published)
VALUES (1, 'Getting Started', 'Setup and introduction', 0, 1);

-- Add a lesson to the module  
INSERT IGNORE INTO lessons (module_id, title, content, duration_minutes, lesson_type, order_index, is_published, is_preview)
VALUES (1, 'What is React?', 
  '<h2>Introduction to React</h2><p>React is a JavaScript library for building user interfaces. It was created by Facebook and is now one of the most popular frontend frameworks.</p><h3>Key Concepts</h3><ul><li>Components - reusable UI pieces</li><li>JSX - HTML-like syntax in JavaScript</li><li>State - dynamic data management</li><li>Props - passing data between components</li></ul>',
  15, 'TEXT', 0, 1, 1);

SELECT 'Seed data inserted successfully!' as status;
SELECT id, email, role, tenant_id FROM users;
