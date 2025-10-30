-- Migration: Add Multi-Role System (Student-Teacher-Admin)
-- Date: 2024-10-29
-- Description: Adds role-based access control with teacher-student linking workflow

-- Step 1: Add role column to users table
ALTER TABLE users 
ADD COLUMN role ENUM('student', 'teacher', 'admin') NOT NULL DEFAULT 'student' AFTER password_hash;

ALTER TABLE users 
ADD COLUMN is_active BOOLEAN NOT NULL DEFAULT true AFTER role;

-- Create index for role-based queries
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_active ON users(is_active);

-- Step 2: Create teacher_students linking table (M:N relationship)
CREATE TABLE teacher_students (
    id INT PRIMARY KEY AUTO_INCREMENT,
    teacher_id INT NOT NULL,
    student_id INT NOT NULL,
    linked_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN NOT NULL DEFAULT true,
    notes TEXT COMMENT 'Teacher notes about student',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign keys
    CONSTRAINT fk_teacher_students_teacher 
        FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_teacher_students_student 
        FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    
    -- Constraints
    CONSTRAINT unique_teacher_student_link UNIQUE (teacher_id, student_id),
    CONSTRAINT chk_no_self_link CHECK (teacher_id != student_id),
    
    -- Indexes
    INDEX idx_teacher_students_teacher (teacher_id),
    INDEX idx_teacher_students_student (student_id),
    INDEX idx_teacher_students_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Links teachers to their students (M:N relationship)';

-- Step 3: Create teacher_link_requests table (workflow management)
CREATE TABLE teacher_link_requests (
    id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT NOT NULL,
    teacher_id INT NOT NULL,
    status ENUM('pending', 'approved', 'rejected', 'cancelled') NOT NULL DEFAULT 'pending',
    request_message TEXT COMMENT 'Student message to teacher',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    reviewed_by INT COMMENT 'Admin who reviewed the request',
    reviewed_at TIMESTAMP NULL,
    rejection_reason TEXT COMMENT 'Reason if rejected',
    admin_notes TEXT COMMENT 'Admin internal notes',
    
    -- Foreign keys
    CONSTRAINT fk_link_request_student 
        FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_link_request_teacher 
        FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_link_request_reviewer 
        FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL,
    
    -- Constraints
    CONSTRAINT chk_request_no_self_link CHECK (student_id != teacher_id),
    
    -- Indexes
    INDEX idx_link_requests_status (status),
    INDEX idx_link_requests_student (student_id),
    INDEX idx_link_requests_teacher (teacher_id),
    INDEX idx_link_requests_reviewer (reviewed_by),
    INDEX idx_link_requests_created (created_at DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Manages teacher-student link requests requiring admin approval';

-- Step 4: Create audit_log table (admin oversight)
CREATE TABLE audit_log (
    id INT PRIMARY KEY AUTO_INCREMENT,
    action_type VARCHAR(50) NOT NULL COMMENT 'Type of action performed',
    performed_by INT NOT NULL COMMENT 'User who performed action',
    target_user_id INT COMMENT 'User affected by action (if applicable)',
    details JSON COMMENT 'Additional action details',
    ip_address VARCHAR(45) COMMENT 'IP address of user',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    severity ENUM('info', 'warning', 'critical') NOT NULL DEFAULT 'info',
    
    -- Foreign keys
    CONSTRAINT fk_audit_performed_by 
        FOREIGN KEY (performed_by) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_audit_target_user 
        FOREIGN KEY (target_user_id) REFERENCES users(id) ON DELETE SET NULL,
    
    -- Indexes
    INDEX idx_audit_action_type (action_type),
    INDEX idx_audit_performed_by (performed_by),
    INDEX idx_audit_target_user (target_user_id),
    INDEX idx_audit_created (created_at DESC),
    INDEX idx_audit_severity (severity)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Tracks all important system actions for auditing and compliance';

-- Step 5: Create teacher_profiles table (optional enhancement)
CREATE TABLE teacher_profiles (
    user_id INT PRIMARY KEY,
    department VARCHAR(100),
    specialization VARCHAR(200) COMMENT 'Teaching specialization (e.g., Advanced SQL)',
    max_students INT NOT NULL DEFAULT 50 COMMENT 'Maximum student capacity',
    bio TEXT COMMENT 'Teacher biography',
    is_accepting_students BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign key
    CONSTRAINT fk_teacher_profile_user 
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_max_students_positive CHECK (max_students >= 0),
    
    -- Index
    INDEX idx_teacher_accepting (is_accepting_students)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Extended profile information for teachers';

-- Step 6: Add created_by column to modules (track who created content)
ALTER TABLE modules 
ADD COLUMN created_by INT COMMENT 'Teacher who created this module' AFTER content;

ALTER TABLE modules
ADD CONSTRAINT fk_module_created_by 
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL;

CREATE INDEX idx_modules_created_by ON modules(created_by);

-- Step 7: Create view for teacher analytics
CREATE OR REPLACE VIEW teacher_class_analytics AS
SELECT 
    t.id as teacher_id,
    t.username as teacher_name,
    COUNT(DISTINCT ts.student_id) as total_students,
    COUNT(DISTINCT CASE WHEN ts.is_active = true THEN ts.student_id END) as active_students,
    COALESCE(AVG(up.score), 0) as class_avg_score,
    COUNT(DISTINCT up.module_id) as modules_in_progress,
    COUNT(DISTINCT up.exercise_id) as exercises_completed
FROM users t
LEFT JOIN teacher_students ts ON t.id = ts.teacher_id
LEFT JOIN user_progress up ON ts.student_id = up.user_id AND ts.is_active = true
WHERE t.role = 'teacher'
GROUP BY t.id, t.username;

-- Step 8: Create view for admin dashboard statistics
CREATE OR REPLACE VIEW admin_dashboard_stats AS
SELECT 
    (SELECT COUNT(*) FROM users WHERE role = 'student' AND is_active = true) as active_students,
    (SELECT COUNT(*) FROM users WHERE role = 'teacher' AND is_active = true) as active_teachers,
    (SELECT COUNT(*) FROM users WHERE role = 'admin' AND is_active = true) as active_admins,
    (SELECT COUNT(*) FROM teacher_link_requests WHERE status = 'pending') as pending_requests,
    (SELECT COUNT(*) FROM teacher_students WHERE is_active = true) as active_links,
    (SELECT COUNT(*) FROM modules) as total_modules,
    (SELECT COUNT(*) FROM lessons) as total_lessons,
    (SELECT COUNT(*) FROM exercises) as total_exercises;

-- Step 9: Insert default admin user (password: admin123 - CHANGE IN PRODUCTION!)
-- Password hash for 'admin123' using bcrypt
INSERT INTO users (username, email, password_hash, role, is_active) 
VALUES (
    'admin',
    'admin@dbms-learning.com',
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYzpLHJ9Hxa',
    'admin',
    true
) ON DUPLICATE KEY UPDATE role='admin';

-- Step 10: Log the migration
INSERT INTO audit_log (action_type, performed_by, details, severity)
SELECT 
    'system_migration',
    id,
    JSON_OBJECT(
        'migration', '001_add_multi_role_system',
        'description', 'Added multi-role system with teacher-student linking',
        'timestamp', NOW()
    ),
    'info'
FROM users WHERE role = 'admin' LIMIT 1;

-- Migration complete
-- Note: Run this migration with caution in production
-- Backup database before applying
