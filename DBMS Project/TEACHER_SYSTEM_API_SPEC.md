# 🧑‍🏫 Teacher & Mentorship System - API Specification

## Overview
This document outlines the complete API structure needed for the Teacher & Mentorship System implementation.

---

## 📊 Database Schema

### Users Table
```sql
CREATE TABLE users (
    user_id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('student', 'teacher') NOT NULL DEFAULT 'student',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_active TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### Teacher Modules Table
```sql
CREATE TABLE teacher_modules (
    module_id INT PRIMARY KEY AUTO_INCREMENT,
    teacher_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    difficulty ENUM('beginner', 'intermediate', 'advanced') NOT NULL,
    visibility ENUM('public', 'private') DEFAULT 'public',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (teacher_id) REFERENCES users(user_id) ON DELETE CASCADE
);
```

### Lessons Table
```sql
CREATE TABLE lessons (
    lesson_id INT PRIMARY KEY AUTO_INCREMENT,
    module_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    order_index INT NOT NULL,
    difficulty ENUM('beginner', 'intermediate', 'advanced'),
    estimated_time INT, -- in minutes
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (module_id) REFERENCES teacher_modules(module_id) ON DELETE CASCADE
);
```

### Exercises Table
```sql
CREATE TABLE exercises (
    exercise_id INT PRIMARY KEY AUTO_INCREMENT,
    lesson_id INT NOT NULL,
    question TEXT NOT NULL,
    solution_query TEXT NOT NULL,
    test_cases JSON, -- Array of test cases
    points INT DEFAULT 10,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (lesson_id) REFERENCES lessons(lesson_id) ON DELETE CASCADE
);
```

### Student Progress Table
```sql
CREATE TABLE student_progress (
    progress_id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT NOT NULL,
    module_id INT NOT NULL,
    lesson_id INT,
    progress_percent DECIMAL(5,2) DEFAULT 0.00,
    completed BOOLEAN DEFAULT FALSE,
    time_spent INT DEFAULT 0, -- in minutes
    last_accessed TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (module_id) REFERENCES teacher_modules(module_id) ON DELETE CASCADE,
    FOREIGN KEY (lesson_id) REFERENCES lessons(lesson_id) ON DELETE SET NULL,
    UNIQUE KEY unique_student_module (student_id, module_id, lesson_id)
);
```

### Challenges Table
```sql
CREATE TABLE challenges (
    challenge_id INT PRIMARY KEY AUTO_INCREMENT,
    teacher_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    difficulty ENUM('easy', 'medium', 'hard') NOT NULL,
    test_cases JSON NOT NULL,
    solution_query TEXT,
    points INT DEFAULT 50,
    time_limit INT, -- in minutes
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (teacher_id) REFERENCES users(user_id) ON DELETE CASCADE
);
```

### Challenge Assignments Table
```sql
CREATE TABLE challenge_assignments (
    assignment_id INT PRIMARY KEY AUTO_INCREMENT,
    challenge_id INT NOT NULL,
    student_id INT NOT NULL,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    due_date TIMESTAMP,
    FOREIGN KEY (challenge_id) REFERENCES challenges(challenge_id) ON DELETE CASCADE,
    FOREIGN KEY (student_id) REFERENCES users(user_id) ON DELETE CASCADE,
    UNIQUE KEY unique_assignment (challenge_id, student_id)
);
```

### Submissions Table
```sql
CREATE TABLE submissions (
    submission_id INT PRIMARY KEY AUTO_INCREMENT,
    challenge_id INT NOT NULL,
    student_id INT NOT NULL,
    query_submitted TEXT NOT NULL,
    score DECIMAL(5,2) DEFAULT 0.00,
    status ENUM('pending', 'passed', 'failed', 'reviewed') DEFAULT 'pending',
    feedback TEXT,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reviewed_at TIMESTAMP,
    reviewed_by INT,
    FOREIGN KEY (challenge_id) REFERENCES challenges(challenge_id) ON DELETE CASCADE,
    FOREIGN KEY (student_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (reviewed_by) REFERENCES users(user_id) ON DELETE SET NULL
);
```

### Feedback Table
```sql
CREATE TABLE feedback (
    feedback_id INT PRIMARY KEY AUTO_INCREMENT,
    teacher_id INT NOT NULL,
    student_id INT NOT NULL,
    message TEXT NOT NULL,
    context VARCHAR(100), -- e.g., 'module', 'challenge', 'general'
    context_id INT, -- ID of module or challenge
    parent_feedback_id INT, -- For threaded discussions
    read_status BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (teacher_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (student_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (parent_feedback_id) REFERENCES feedback(feedback_id) ON DELETE CASCADE
);
```

### Module Enrollments Table
```sql
CREATE TABLE module_enrollments (
    enrollment_id INT PRIMARY KEY AUTO_INCREMENT,
    module_id INT NOT NULL,
    student_id INT NOT NULL,
    enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (module_id) REFERENCES teacher_modules(module_id) ON DELETE CASCADE,
    FOREIGN KEY (student_id) REFERENCES users(user_id) ON DELETE CASCADE,
    UNIQUE KEY unique_enrollment (module_id, student_id)
);
```

---

## 🔐 Authentication Endpoints

### Register User
```
POST /api/auth/register
```
**Request Body:**
```json
{
  "username": "string",
  "email": "string",
  "password": "string",
  "role": "student" | "teacher"
}
```
**Response:**
```json
{
  "user": {
    "user_id": 1,
    "username": "string",
    "email": "string",
    "role": "student"
  },
  "access_token": "jwt_token"
}
```

### Login
```
POST /api/auth/login
```
**Request Body:**
```json
{
  "username": "string",
  "password": "string"
}
```
**Response:**
```json
{
  "user": {
    "user_id": 1,
    "username": "string",
    "email": "string",
    "role": "teacher"
  },
  "access_token": "jwt_token"
}
```

---

## 👨‍🏫 Teacher Endpoints

### Get Teacher Dashboard Stats
```
GET /api/teacher/dashboard
Headers: Authorization: Bearer {token}
```
**Response:**
```json
{
  "totalStudents": 45,
  "totalModules": 12,
  "avgProgress": 68.5,
  "pendingSubmissions": 8,
  "recentActivity": [
    {
      "student_name": "John Doe",
      "action": "Completed Module: SQL Basics",
      "timestamp": "2024-10-25T10:30:00Z"
    }
  ]
}
```

### Get Teacher's Modules
```
GET /api/teacher/modules
Headers: Authorization: Bearer {token}
Query Params: ?visibility=all|public|private
```
**Response:**
```json
{
  "modules": [
    {
      "module_id": 1,
      "title": "SQL Fundamentals",
      "description": "Learn SQL basics",
      "difficulty": "beginner",
      "visibility": "public",
      "lessons_count": 12,
      "students_count": 45,
      "created_at": "2024-01-15T00:00:00Z"
    }
  ]
}
```

### Create Module
```
POST /api/teacher/modules
Headers: Authorization: Bearer {token}
```
**Request Body:**
```json
{
  "title": "Advanced SQL Techniques",
  "description": "Master complex queries",
  "difficulty": "advanced",
  "visibility": "public"
}
```
**Response:**
```json
{
  "module_id": 13,
  "message": "Module created successfully"
}
```

### Update Module
```
PUT /api/teacher/modules/:moduleId
Headers: Authorization: Bearer {token}
```
**Request Body:**
```json
{
  "title": "Updated Title",
  "description": "Updated description",
  "difficulty": "intermediate",
  "visibility": "private"
}
```

### Delete Module
```
DELETE /api/teacher/modules/:moduleId
Headers: Authorization: Bearer {token}
```

### Get Module Lessons
```
GET /api/teacher/modules/:moduleId/lessons
Headers: Authorization: Bearer {token}
```
**Response:**
```json
{
  "lessons": [
    {
      "lesson_id": 1,
      "title": "Introduction to SELECT",
      "content": "Lesson content...",
      "order_index": 1,
      "difficulty": "beginner",
      "estimated_time": 30
    }
  ]
}
```

### Create Lesson
```
POST /api/teacher/modules/:moduleId/lessons
Headers: Authorization: Bearer {token}
```
**Request Body:**
```json
{
  "title": "JOIN Operations",
  "content": "Detailed lesson content...",
  "order_index": 2,
  "difficulty": "intermediate",
  "estimated_time": 45
}
```

### Create Exercise
```
POST /api/teacher/lessons/:lessonId/exercises
Headers: Authorization: Bearer {token}
```
**Request Body:**
```json
{
  "question": "Write a query to find all employees...",
  "solution_query": "SELECT * FROM employees WHERE...",
  "test_cases": [
    {
      "input": "...",
      "expected_output": "..."
    }
  ],
  "points": 10
}
```

### Get Students Progress
```
GET /api/teacher/students
Headers: Authorization: Bearer {token}
Query Params: ?moduleId=1 (optional)
```
**Response:**
```json
{
  "students": [
    {
      "student_id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "completed_modules": 8,
      "total_modules": 12,
      "avg_score": 85.5,
      "time_spent": 2700, // minutes
      "last_active": "2024-10-25T10:00:00Z",
      "progress_percent": 67
    }
  ]
}
```

### Get Student Details
```
GET /api/teacher/students/:studentId
Headers: Authorization: Bearer {token}
```
**Response:**
```json
{
  "student": {
    "student_id": 1,
    "name": "John Doe",
    "email": "john@example.com"
  },
  "modules": [
    {
      "module_id": 1,
      "title": "SQL Basics",
      "progress_percent": 100,
      "completed": true,
      "score": 95
    }
  ],
  "challenges": [
    {
      "challenge_id": 1,
      "title": "JOIN Challenge",
      "status": "passed",
      "score": 90,
      "submitted_at": "2024-10-20T15:00:00Z"
    }
  ]
}
```

### Create Challenge
```
POST /api/teacher/challenges
Headers: Authorization: Bearer {token}
```
**Request Body:**
```json
{
  "title": "Complex JOIN Challenge",
  "description": "Write a query that...",
  "difficulty": "hard",
  "test_cases": [
    {
      "input_data": "...",
      "expected_output": "..."
    }
  ],
  "solution_query": "SELECT ...",
  "points": 100,
  "time_limit": 60
}
```

### Assign Challenge
```
POST /api/teacher/challenges/:challengeId/assign
Headers: Authorization: Bearer {token}
```
**Request Body:**
```json
{
  "student_ids": [1, 2, 3],
  "due_date": "2024-11-01T23:59:59Z"
}
```

### Get Submissions
```
GET /api/teacher/submissions
Headers: Authorization: Bearer {token}
Query Params: ?status=pending|passed|failed&challengeId=1
```
**Response:**
```json
{
  "submissions": [
    {
      "submission_id": 1,
      "student_name": "John Doe",
      "challenge_title": "JOIN Challenge",
      "query_submitted": "SELECT ...",
      "score": 85,
      "status": "pending",
      "submitted_at": "2024-10-25T10:00:00Z"
    }
  ]
}
```

### Review Submission
```
PUT /api/teacher/submissions/:submissionId/review
Headers: Authorization: Bearer {token}
```
**Request Body:**
```json
{
  "score": 90,
  "status": "passed",
  "feedback": "Great work! Consider optimizing..."
}
```

### Send Feedback
```
POST /api/teacher/feedback
Headers: Authorization: Bearer {token}
```
**Request Body:**
```json
{
  "student_id": 1,
  "message": "Great progress on SQL JOINs!",
  "context": "module",
  "context_id": 3
}
```

### Get Analytics
```
GET /api/teacher/analytics
Headers: Authorization: Bearer {token}
Query Params: ?moduleId=1 (optional)
```
**Response:**
```json
{
  "overview": {
    "total_students": 45,
    "avg_progress": 68.5,
    "avg_score": 82.3
  },
  "top_performers": [
    {
      "student_id": 1,
      "name": "Sarah Williams",
      "avg_score": 95.5
    }
  ],
  "common_mistakes": [
    {
      "error_type": "syntax_error",
      "count": 23,
      "example": "Missing semicolon"
    }
  ],
  "module_difficulty_heatmap": [
    {
      "module_id": 1,
      "title": "SQL Basics",
      "avg_score": 90,
      "completion_rate": 95
    }
  ]
}
```

### Export Report
```
GET /api/teacher/reports/export
Headers: Authorization: Bearer {token}
Query Params: ?format=csv|excel&moduleId=1
```
**Response:** File download (CSV or Excel)

---

## 🎓 Student Endpoints

### Get Enrolled Modules
```
GET /api/student/modules
Headers: Authorization: Bearer {token}
```
**Response:**
```json
{
  "modules": [
    {
      "module_id": 1,
      "title": "SQL Fundamentals",
      "teacher_name": "Prof. Smith",
      "progress_percent": 67,
      "completed": false
    }
  ]
}
```

### Enroll in Module
```
POST /api/student/modules/:moduleId/enroll
Headers: Authorization: Bearer {token}
```

### Get Assigned Challenges
```
GET /api/student/challenges
Headers: Authorization: Bearer {token}
Query Params: ?status=pending|completed
```

### Submit Challenge Solution
```
POST /api/student/challenges/:challengeId/submit
Headers: Authorization: Bearer {token}
```
**Request Body:**
```json
{
  "query_submitted": "SELECT * FROM ..."
}
```
**Response:**
```json
{
  "submission_id": 1,
  "score": 85,
  "status": "passed",
  "feedback": "Good job! Consider..."
}
```

### Get Feedback
```
GET /api/student/feedback
Headers: Authorization: Bearer {token}
Query Params: ?unread=true
```
**Response:**
```json
{
  "feedback": [
    {
      "feedback_id": 1,
      "teacher_name": "Prof. Smith",
      "message": "Great work on JOINs!",
      "context": "module",
      "read_status": false,
      "created_at": "2024-10-25T10:00:00Z"
    }
  ]
}
```

### Reply to Feedback
```
POST /api/student/feedback/:feedbackId/reply
Headers: Authorization: Bearer {token}
```
**Request Body:**
```json
{
  "message": "Thank you! I have a question about..."
}
```

### Mark Feedback as Read
```
PUT /api/student/feedback/:feedbackId/read
Headers: Authorization: Bearer {token}
```

---

## 🔒 Role-Based Access Control

### Middleware Implementation
```javascript
// Example middleware for role checking
const requireRole = (role) => {
  return (req, res, next) => {
    if (req.user.role !== role) {
      return res.status(403).json({ error: 'Access denied' });
    }
    next();
  };
};

// Usage
app.get('/api/teacher/dashboard', 
  authenticateToken, 
  requireRole('teacher'), 
  getDashboard
);
```

### JWT Token Structure
```json
{
  "user_id": 1,
  "username": "john_doe",
  "email": "john@example.com",
  "role": "teacher",
  "iat": 1698249600,
  "exp": 1698336000
}
```

---

## 📊 Response Status Codes

- `200 OK` - Successful GET, PUT requests
- `201 Created` - Successful POST requests
- `204 No Content` - Successful DELETE requests
- `400 Bad Request` - Invalid input data
- `401 Unauthorized` - Missing or invalid token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

---

## 🔔 Notification System (Optional Enhancement)

### Get Notifications
```
GET /api/notifications
Headers: Authorization: Bearer {token}
```
**Response:**
```json
{
  "notifications": [
    {
      "notification_id": 1,
      "type": "feedback",
      "message": "New feedback from Prof. Smith",
      "read": false,
      "created_at": "2024-10-25T10:00:00Z"
    }
  ]
}
```

---

## 📝 Notes for Backend Implementation

1. **Authentication**: Use JWT tokens with role information
2. **Authorization**: Implement middleware to check user roles
3. **Validation**: Validate all input data before processing
4. **Error Handling**: Return consistent error messages
5. **Pagination**: Implement pagination for list endpoints
6. **Rate Limiting**: Add rate limiting to prevent abuse
7. **Logging**: Log all teacher actions for audit trail
8. **File Uploads**: Support CSV/Excel export for reports
9. **Real-time**: Consider WebSockets for live notifications
10. **Testing**: Write comprehensive API tests

---

**Version**: 1.0  
**Last Updated**: October 25, 2025  
**Status**: Ready for Implementation
