"""
Add analytics and tracking tables for the enhanced module system
This demonstrates DBMS concepts: normalization, referential integrity, and temporal data
"""
import sqlite3
from datetime import datetime

db_path = 'instance/dbms_platform.db'

conn = sqlite3.connect(db_path)
cursor = conn.cursor()

print("="*70)
print("ADDING ANALYTICS AND TRACKING TABLES")
print("="*70)

# 1. Module Access Tracking - Track when students access modules
print("\n1. Creating module_access table...")
cursor.execute("""
CREATE TABLE IF NOT EXISTS module_access (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL,
    module_id INTEGER NOT NULL,
    first_accessed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_accessed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    total_time_spent INTEGER DEFAULT 0,
    FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (module_id) REFERENCES modules(id) ON DELETE CASCADE,
    UNIQUE(student_id, module_id)
)
""")
print("✅ module_access table created")

# 2. Lesson Progress - Track lesson completion
print("\n2. Creating lesson_progress table...")
cursor.execute("""
CREATE TABLE IF NOT EXISTS lesson_progress (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL,
    lesson_id INTEGER NOT NULL,
    module_id INTEGER NOT NULL,
    started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    completed_at DATETIME,
    is_completed BOOLEAN DEFAULT 0,
    FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE,
    FOREIGN KEY (module_id) REFERENCES modules(id) ON DELETE CASCADE,
    UNIQUE(student_id, lesson_id)
)
""")
print("✅ lesson_progress table created")

# 3. Exercise Attempts - Track all exercise attempts (not just completion)
print("\n3. Creating exercise_attempts table...")
cursor.execute("""
CREATE TABLE IF NOT EXISTS exercise_attempts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL,
    exercise_id INTEGER NOT NULL,
    lesson_id INTEGER NOT NULL,
    module_id INTEGER NOT NULL,
    submitted_answer TEXT,
    is_correct BOOLEAN DEFAULT 0,
    score_earned INTEGER DEFAULT 0,
    attempted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (exercise_id) REFERENCES exercises(id) ON DELETE CASCADE,
    FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE,
    FOREIGN KEY (module_id) REFERENCES modules(id) ON DELETE CASCADE
)
""")
print("✅ exercise_attempts table created")

# 4. Module Completion - Track overall module completion status
print("\n4. Creating module_completion table...")
cursor.execute("""
CREATE TABLE IF NOT EXISTS module_completion (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL,
    module_id INTEGER NOT NULL,
    started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    completed_at DATETIME,
    is_completed BOOLEAN DEFAULT 0,
    total_score INTEGER DEFAULT 0,
    completion_percentage REAL DEFAULT 0.0,
    FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (module_id) REFERENCES modules(id) ON DELETE CASCADE,
    UNIQUE(student_id, module_id)
)
""")
print("✅ module_completion table created")

# 5. Add updated_at column to modules table
print("\n5. Adding updated_at to modules table...")
try:
    cursor.execute("ALTER TABLE modules ADD COLUMN updated_at DATETIME")
    print("✅ updated_at column added to modules")
except sqlite3.OperationalError as e:
    print(f"⚠️  Column might already exist: {e}")

# 6. Add updated_at column to lessons table
print("\n6. Adding updated_at to lessons table...")
try:
    cursor.execute("ALTER TABLE lessons ADD COLUMN updated_at DATETIME")
    cursor.execute("ALTER TABLE lessons ADD COLUMN created_at DATETIME DEFAULT CURRENT_TIMESTAMP")
    print("✅ Timestamp columns added to lessons")
except sqlite3.OperationalError as e:
    print(f"⚠️  Columns might already exist: {e}")

# 7. Add updated_at column to exercises table
print("\n7. Adding timestamps to exercises table...")
try:
    cursor.execute("ALTER TABLE exercises ADD COLUMN created_at DATETIME DEFAULT CURRENT_TIMESTAMP")
    cursor.execute("ALTER TABLE exercises ADD COLUMN updated_at DATETIME")
    print("✅ Timestamp columns added to exercises")
except sqlite3.OperationalError as e:
    print(f"⚠️  Columns might already exist: {e}")

# Create indexes for better query performance
print("\n8. Creating indexes for analytics queries...")
indexes = [
    "CREATE INDEX IF NOT EXISTS idx_module_access_student ON module_access(student_id)",
    "CREATE INDEX IF NOT EXISTS idx_module_access_module ON module_access(module_id)",
    "CREATE INDEX IF NOT EXISTS idx_lesson_progress_student ON lesson_progress(student_id)",
    "CREATE INDEX IF NOT EXISTS idx_lesson_progress_module ON lesson_progress(module_id)",
    "CREATE INDEX IF NOT EXISTS idx_exercise_attempts_student ON exercise_attempts(student_id)",
    "CREATE INDEX IF NOT EXISTS idx_exercise_attempts_exercise ON exercise_attempts(exercise_id)",
    "CREATE INDEX IF NOT EXISTS idx_module_completion_student ON module_completion(student_id)",
    "CREATE INDEX IF NOT EXISTS idx_module_completion_module ON module_completion(module_id)",
    "CREATE INDEX IF NOT EXISTS idx_modules_teacher ON modules(teacher_id)",
    "CREATE INDEX IF NOT EXISTS idx_modules_published ON modules(is_published)"
]

for idx_sql in indexes:
    cursor.execute(idx_sql)
print("✅ All indexes created")

conn.commit()

# Verify tables
print("\n" + "="*70)
print("VERIFICATION - All Tables in Database:")
print("="*70)
cursor.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")
tables = cursor.fetchall()
for table in tables:
    cursor.execute(f"SELECT COUNT(*) FROM {table[0]}")
    count = cursor.fetchone()[0]
    print(f"  ✓ {table[0]}: {count} rows")

conn.close()

print("\n" + "="*70)
print("✅ ANALYTICS SCHEMA MIGRATION COMPLETED SUCCESSFULLY")
print("="*70)
print("\nNew Tables Added:")
print("  1. module_access - Tracks student module access")
print("  2. lesson_progress - Tracks lesson completion")
print("  3. exercise_attempts - Tracks all exercise attempts")
print("  4. module_completion - Tracks overall module completion")
print("\nThese tables demonstrate:")
print("  • Referential Integrity (CASCADE deletes)")
print("  • Temporal Data (timestamps)")
print("  • Normalization (separate concerns)")
print("  • Indexes (query optimization)")
