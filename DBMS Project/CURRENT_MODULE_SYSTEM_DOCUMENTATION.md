# Current Module System Documentation

## Overview
The DBMS Learning Platform has a complete module management system that allows teachers to create, manage, and publish learning modules for students. This document explains the current implementation.

---

## Database Schema

### Modules Table
```sql
CREATE TABLE modules (
    id INTEGER PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    level VARCHAR(20),              -- 'beginner', 'intermediate', 'advanced'
    learning_path VARCHAR(50),      -- 'fundamentals', 'advanced', 'specialization'
    order INTEGER,                  -- Display order
    estimated_time INTEGER,         -- Time in minutes
    content TEXT,                   -- JSON content
    is_published BOOLEAN DEFAULT 0, -- Visibility to students
    teacher_id INTEGER,             -- FK to users table
    created_at DATETIME
);
```

### Lessons Table
```sql
CREATE TABLE lessons (
    id INTEGER PRIMARY KEY,
    module_id INTEGER NOT NULL,     -- FK to modules
    title VARCHAR(200) NOT NULL,
    content TEXT,                   -- HTML/Markdown content
    code_examples TEXT,             -- JSON array
    order INTEGER,                  -- Display order within module
    estimated_time INTEGER          -- Time in minutes
);
```

### Exercises Table
```sql
CREATE TABLE exercises (
    id INTEGER PRIMARY KEY,
    lesson_id INTEGER NOT NULL,     -- FK to lessons
    title VARCHAR(200) NOT NULL,
    description TEXT,
    difficulty VARCHAR(20),         -- 'easy', 'medium', 'hard'
    question TEXT NOT NULL,
    expected_output TEXT,           -- JSON
    hints TEXT,                     -- JSON array
    solution TEXT,
    points INTEGER DEFAULT 10
);
```

---

## Backend API Endpoints

### Module Management (Teacher Only)

#### 1. GET /api/learning/modules
**Purpose:** Get all modules (filtered by role)
- **Authentication:** Optional (JWT token)
- **Authorization:** 
  - Teachers: See only their own modules
  - Students/Public: See only published modules
- **Response:**
```json
{
  "modules": [
    {
      "id": 1,
      "title": "SQL Fundamentals",
      "description": "Learn the basics of SQL",
      "level": "beginner",
      "difficulty": "beginner",
      "learning_path": "fundamentals",
      "order": 1,
      "estimated_time": 60,
      "is_published": true,
      "teacher_id": 15,
      "lesson_count": 5,
      "exercise_count": 10,
      "created_at": "2025-10-07T13:02:59.985484"
    }
  ]
}
```

#### 2. POST /api/learning/modules
**Purpose:** Create a new module
- **Authentication:** Required (JWT token)
- **Authorization:** Teacher role only
- **Request Body:**
```json
{
  "title": "Introduction to SQL Joins",
  "description": "Master different types of SQL joins",
  "difficulty": "intermediate",
  "is_published": false
}
```
- **Response:**
```json
{
  "message": "Module created successfully",
  "module": {
    "id": 3,
    "title": "Introduction to SQL Joins",
    "description": "Master different types of SQL joins",
    "level": "intermediate",
    "difficulty": "intermediate",
    "order": 3,
    "is_published": false,
    "teacher_id": 15,
    "lesson_count": 0,
    "exercise_count": 0
  }
}
```

#### 3. PUT /api/learning/modules/:id
**Purpose:** Update a module
- **Authentication:** Required (JWT token)
- **Authorization:** Teacher role, must own the module
- **Request Body:**
```json
{
  "title": "Updated Title",
  "description": "Updated description",
  "difficulty": "advanced",
  "is_published": true
}
```

#### 4. DELETE /api/learning/modules/:id
**Purpose:** Delete a module
- **Authentication:** Required (JWT token)
- **Authorization:** Teacher role, must own the module

### Lesson Management

#### 5. GET /api/learning/modules/:moduleId/lessons
**Purpose:** Get all lessons for a module
- **Authentication:** None required
- **Response:**
```json
{
  "lessons": [
    {
      "id": 1,
      "module_id": 1,
      "title": "Introduction to SELECT",
      "content": "HTML/Markdown content here",
      "code_examples": ["SELECT * FROM users;"],
      "order": 1,
      "estimated_time": 15,
      "exercises_count": 3
    }
  ]
}
```

#### 6. POST /api/learning/modules/:moduleId/lessons
**Purpose:** Create a new lesson in a module
- **Authentication:** Required (JWT token)
- **Authorization:** Teacher role only
- **Request Body:**
```json
{
  "title": "Understanding WHERE Clause",
  "content": "Detailed lesson content...",
  "order": 2
}
```

#### 7. PUT /api/learning/lessons/:id
**Purpose:** Update a lesson
- **Authentication:** Required (JWT token)
- **Authorization:** Teacher role only

#### 8. DELETE /api/learning/lessons/:id
**Purpose:** Delete a lesson
- **Authentication:** Required (JWT token)
- **Authorization:** Teacher role only

### Student Endpoints

#### 9. GET /api/learning/modules/:id
**Purpose:** Get specific module details with lessons

#### 10. GET /api/learning/lessons/:id
**Purpose:** Get specific lesson details with exercises

#### 11. GET /api/learning/exercises/:id
**Purpose:** Get specific exercise details

#### 12. POST /api/learning/exercises/:id/submit
**Purpose:** Submit exercise solution
- **Authentication:** Required (JWT token)
- **Request Body:**
```json
{
  "solution": "SELECT * FROM users WHERE age > 18;"
}
```
- **Response:**
```json
{
  "correct": true,
  "score": 10,
  "message": "Correct! Well done!",
  "solution": null
}
```

#### 13. GET /api/learning/progress
**Purpose:** Get user's learning progress
- **Authentication:** Required (JWT token)

---

## Frontend Components

### Teacher Module Management Page
**File:** `frontend/src/pages/TeacherModules.js`

**Features:**
1. **Module List View**
   - Displays all modules created by the teacher
   - Shows stats: Total modules, Published, Draft, Total lessons
   - Each module card shows:
     - Difficulty badge (Beginner/Intermediate/Advanced)
     - Publication status
     - Title and description
     - Lesson count and exercise count
     - Action buttons: Edit, Publish/Unpublish, Delete

2. **Create Module Modal**
   - Title input (required)
   - Description textarea
   - Difficulty level dropdown (beginner/intermediate/advanced)
   - "Publish immediately" checkbox
   - Create/Cancel buttons

3. **Module Actions**
   - **Edit:** Navigate to `/teacher/modules/:id/edit`
   - **Publish/Unpublish:** Toggle module visibility to students
   - **Delete:** Remove module with confirmation

**API Integration:**
```javascript
// Fetch modules
const response = await axios.get(`${API_URL}/learning/modules`, {
  headers: { Authorization: `Bearer ${token}` }
});

// Create module
await axios.post(
  `${API_URL}/learning/modules`,
  { title, description, difficulty, is_published },
  { headers: { Authorization: `Bearer ${token}` } }
);

// Update module
await axios.put(
  `${API_URL}/learning/modules/${moduleId}`,
  { is_published: !currentStatus },
  { headers: { Authorization: `Bearer ${token}` } }
);

// Delete module
await axios.delete(`${API_URL}/learning/modules/${moduleId}`, {
  headers: { Authorization: `Bearer ${token}` }
});
```

---

## Authentication & Authorization

### Middleware
**File:** `backend/middleware/auth_middleware.py`

**Decorators:**
- `@teacher_required` - Ensures user is authenticated and has teacher role
- `@student_required` - Ensures user is authenticated and has student role
- `@admin_required` - Ensures user is authenticated and has admin role

**How it works:**
1. Extracts JWT token from Authorization header
2. Verifies token validity
3. Gets user from database
4. Checks user role matches required role
5. Passes user object to route function

**Example:**
```python
@learning_bp.route('/modules', methods=['POST'])
@teacher_required
def create_module(current_user):
    # current_user is automatically passed by decorator
    module = Module(
        title=data['title'],
        teacher_id=current_user.id  # Link to teacher
    )
```

---

## Data Flow

### Creating a Module (Teacher)
```
1. Teacher clicks "Create Module" button
   ↓
2. Modal opens with form
   ↓
3. Teacher fills: title, description, difficulty, is_published
   ↓
4. Frontend sends POST to /api/learning/modules with JWT token
   ↓
5. Backend @teacher_required decorator validates token & role
   ↓
6. Backend creates Module record with teacher_id
   ↓
7. Backend returns created module data
   ↓
8. Frontend refreshes module list
   ↓
9. New module appears in teacher's dashboard
```

### Viewing Modules (Student)
```
1. Student navigates to learning page
   ↓
2. Frontend sends GET to /api/learning/modules with JWT token
   ↓
3. Backend checks user role (student)
   ↓
4. Backend filters: WHERE is_published = true
   ↓
5. Backend returns only published modules
   ↓
6. Frontend displays available modules to student
```

---

## Current Features

### ✅ Implemented
1. **Module CRUD Operations**
   - Create, Read, Update, Delete modules
   - Teacher ownership and authorization
   - Publish/unpublish functionality

2. **Lesson Management**
   - Create lessons within modules
   - Order lessons
   - Rich content support (HTML/Markdown)

3. **Exercise System**
   - Create exercises for lessons
   - Submit and validate solutions
   - Point system
   - Hints support

4. **Progress Tracking**
   - Track user progress per exercise
   - Calculate completion percentages
   - Module-wise progress

5. **Role-Based Access Control**
   - Teachers manage their own modules
   - Students see only published content
   - Proper authorization checks

6. **UI/UX**
   - Modern, responsive design
   - Gradient backgrounds and cards
   - Stats dashboard
   - Modal dialogs
   - Confirmation prompts

### 🔧 Technical Implementation
- **Backend:** Flask + SQLAlchemy + JWT
- **Frontend:** React + Axios + React Router
- **Database:** SQLite (development)
- **Authentication:** JWT tokens with role-based access
- **Styling:** Tailwind CSS

---

## Module Lifecycle

```
Draft (is_published=false)
  ↓
Teacher creates module
  ↓
Teacher adds lessons & exercises
  ↓
Teacher publishes (is_published=true)
  ↓
Students can see and access
  ↓
Teacher can unpublish anytime
  ↓
Teacher can edit or delete
```

---

## Key Relationships

```
User (Teacher)
  ↓ has many
Module
  ↓ has many
Lesson
  ↓ has many
Exercise
  ↓ tracked by
UserProgress
  ↓ belongs to
User (Student)
```

---

## Security Features

1. **JWT Authentication:** All protected routes require valid JWT token
2. **Role-Based Authorization:** Teachers can only manage their own modules
3. **Input Validation:** Required fields checked on backend
4. **SQL Injection Prevention:** SQLAlchemy ORM prevents SQL injection
5. **CORS Protection:** Only allowed origins can access API

---

## Example Data

### Sample Module
```json
{
  "id": 1,
  "title": "SQL Fundamentals",
  "description": "Learn the basics of SQL and database querying",
  "level": "beginner",
  "learning_path": "fundamentals",
  "order": 1,
  "estimated_time": 60,
  "is_published": true,
  "teacher_id": 15,
  "created_at": "2025-10-07T13:02:59.985484"
}
```

### Sample Lesson
```json
{
  "id": 1,
  "module_id": 1,
  "title": "Introduction to SELECT",
  "content": "<h2>The SELECT Statement</h2><p>The SELECT statement is used to query data...</p>",
  "code_examples": [
    "SELECT * FROM users;",
    "SELECT name, email FROM users;"
  ],
  "order": 1,
  "estimated_time": 15
}
```

### Sample Exercise
```json
{
  "id": 1,
  "lesson_id": 1,
  "title": "Basic SELECT Query",
  "description": "Write a query to select all columns from the users table",
  "difficulty": "easy",
  "question": "Select all data from the 'users' table",
  "expected_output": {"columns": ["id", "name", "email"], "rows": 5},
  "hints": ["Use SELECT *", "Don't forget the table name"],
  "solution": "SELECT * FROM users;",
  "points": 10
}
```

---

## Files Structure

```
backend/
├── routes/
│   └── learning_routes.py          # All module/lesson/exercise endpoints
├── middleware/
│   └── auth_middleware.py          # Authentication decorators
├── models.py                       # Module, Lesson, Exercise models
└── instance/
    └── dbms_platform.db           # SQLite database

frontend/
└── src/
    └── pages/
        └── TeacherModules.js      # Teacher module management UI
```

---

## Recent Fixes Applied

1. **Database Schema Sync:** Added missing columns (is_published, teacher_id, learning_path, estimated_time)
2. **Authorization:** Added ownership checks for update/delete operations
3. **Filtering:** Teachers see only their modules, students see only published
4. **Field Mapping:** Fixed order_index → order for lessons
5. **Response Data:** Include lesson_count and exercise_count in responses

---

This system is fully functional and ready for use. Teachers can create comprehensive learning modules with lessons and exercises, while students can access published content and track their progress.
