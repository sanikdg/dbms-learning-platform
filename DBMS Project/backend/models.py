from flask_sqlalchemy import SQLAlchemy
from flask_bcrypt import Bcrypt
from datetime import datetime
import json

db = SQLAlchemy()
bcrypt = Bcrypt()

class User(db.Model):
    """User model for authentication and progress tracking"""
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), nullable=False, default='student')  # student, teacher, admin
    is_active = db.Column(db.Boolean, nullable=False, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    last_login = db.Column(db.DateTime)
    
    # Gamification fields
    total_points = db.Column(db.Integer, default=0)
    level = db.Column(db.Integer, default=1)
    current_streak = db.Column(db.Integer, default=0)
    longest_streak = db.Column(db.Integer, default=0)
    last_activity_date = db.Column(db.Date)
    rank = db.Column(db.String(50), default='Beginner')
    
    # Relationships
    progress = db.relationship('UserProgress', backref='user', lazy=True, cascade='all, delete-orphan')
    query_history = db.relationship('QueryHistory', backref='user', lazy=True, cascade='all, delete-orphan')
    projects = db.relationship('UserProject', backref='user', lazy=True, cascade='all, delete-orphan')
    achievements = db.relationship('UserAchievement', backref='user', lazy=True, cascade='all, delete-orphan')
    game_progress = db.relationship('GameProgress', backref='user', lazy=True, cascade='all, delete-orphan')
    
    # Multi-role relationships
    # As teacher: students linked to this teacher
    students = db.relationship('TeacherStudent', foreign_keys='TeacherStudent.teacher_id', 
                              backref='teacher', lazy=True, cascade='all, delete-orphan')
    # As student: teachers linked to this student
    teachers = db.relationship('TeacherStudent', foreign_keys='TeacherStudent.student_id',
                              backref='student', lazy=True, cascade='all, delete-orphan')
    # Teacher profile
    teacher_profile = db.relationship('TeacherProfile', backref='user', uselist=False, cascade='all, delete-orphan')
    
    def set_password(self, password):
        """Hash and set password"""
        self.password_hash = bcrypt.generate_password_hash(password).decode('utf-8')
    
    def check_password(self, password):
        """Verify password"""
        return bcrypt.check_password_hash(self.password_hash, password)
    
    def to_dict(self):
        """Convert user to dictionary"""
        return {
            'id': self.id,
            'username': self.username,
            'email': self.email,
            'role': self.role,
            'is_active': self.is_active,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'last_login': self.last_login.isoformat() if self.last_login else None,
            'total_points': self.total_points,
            'level': self.level,
            'longest_streak': self.longest_streak,
            'rank': self.rank
        }

class Module(db.Model):
    """Learning module containing lessons and exercises"""
    __tablename__ = 'modules'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    level = db.Column(db.String(20))  # beginner, intermediate, advanced
    learning_path = db.Column(db.String(50))  # fundamentals, advanced, specialization
    order = db.Column(db.Integer)
    estimated_time = db.Column(db.Integer)  # in minutes
    content = db.Column(db.Text)  # JSON content
    is_published = db.Column(db.Boolean, default=False)  # Whether module is visible to students
    teacher_id = db.Column(db.Integer, db.ForeignKey('users.id'))  # Teacher who created it
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    lessons = db.relationship('Lesson', backref='module', lazy=True, cascade='all, delete-orphan')
    
    def to_dict(self):
        # Safely parse JSON content
        content_data = {}
        if self.content:
            try:
                content_data = json.loads(self.content)
            except:
                content_data = {}
        
        # Safely count lessons and exercises
        try:
            lessons_count = len(self.lessons) if self.lessons else 0
            exercises_count = sum(len(lesson.exercises) for lesson in self.lessons) if self.lessons else 0
        except:
            lessons_count = 0
            exercises_count = 0
        
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'level': self.level,
            'learning_path': self.learning_path,
            'order': self.order,
            'estimated_time': self.estimated_time,
            'content': content_data,
            'lessons_count': lessons_count,
            'exercises_count': exercises_count
        }

class Lesson(db.Model):
    """Individual lesson within a module"""
    __tablename__ = 'lessons'
    
    id = db.Column(db.Integer, primary_key=True)
    module_id = db.Column(db.Integer, db.ForeignKey('modules.id'), nullable=False)
    title = db.Column(db.String(200), nullable=False)
    content = db.Column(db.Text)  # HTML/Markdown content
    code_examples = db.Column(db.Text)  # JSON array of code examples
    order = db.Column(db.Integer)
    estimated_time = db.Column(db.Integer)  # in minutes
    
    # Relationships
    exercises = db.relationship('Exercise', backref='lesson', lazy=True, cascade='all, delete-orphan')
    
    def to_dict(self):
        return {
            'id': self.id,
            'module_id': self.module_id,
            'title': self.title,
            'content': self.content,
            'code_examples': json.loads(self.code_examples) if self.code_examples else [],
            'order': self.order,
            'estimated_time': self.estimated_time,
            'exercises_count': len(self.exercises)
        }

class Exercise(db.Model):
    """Practice exercises for lessons"""
    __tablename__ = 'exercises'
    
    id = db.Column(db.Integer, primary_key=True)
    lesson_id = db.Column(db.Integer, db.ForeignKey('lessons.id'), nullable=False)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    difficulty = db.Column(db.String(20))  # easy, medium, hard
    question = db.Column(db.Text, nullable=False)
    expected_output = db.Column(db.Text)  # JSON
    hints = db.Column(db.Text)  # JSON array
    solution = db.Column(db.Text)
    points = db.Column(db.Integer, default=10)
    
    def to_dict(self):
        return {
            'id': self.id,
            'lesson_id': self.lesson_id,
            'title': self.title,
            'description': self.description,
            'difficulty': self.difficulty,
            'question': self.question,
            'expected_output': json.loads(self.expected_output) if self.expected_output else None,
            'hints': json.loads(self.hints) if self.hints else [],
            'points': self.points
        }

class UserProgress(db.Model):
    """Track user progress through modules and lessons"""
    __tablename__ = 'user_progress'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    module_id = db.Column(db.Integer, db.ForeignKey('modules.id'))
    lesson_id = db.Column(db.Integer, db.ForeignKey('lessons.id'))
    exercise_id = db.Column(db.Integer, db.ForeignKey('exercises.id'))
    completed = db.Column(db.Boolean, default=False)
    score = db.Column(db.Integer)
    completed_at = db.Column(db.DateTime)
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'module_id': self.module_id,
            'lesson_id': self.lesson_id,
            'exercise_id': self.exercise_id,
            'completed': self.completed,
            'score': self.score,
            'completed_at': self.completed_at.isoformat() if self.completed_at else None
        }

class QueryHistory(db.Model):
    """Store user's query history"""
    __tablename__ = 'query_history'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    query = db.Column(db.Text, nullable=False)
    database_type = db.Column(db.String(20))  # sqlite, mysql, postgresql
    database_name = db.Column(db.String(100))
    execution_time = db.Column(db.Float)  # in seconds
    rows_affected = db.Column(db.Integer)
    success = db.Column(db.Boolean, default=True)
    error_message = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'query': self.query,
            'database_type': self.database_type,
            'database_name': self.database_name,
            'execution_time': self.execution_time,
            'rows_affected': self.rows_affected,
            'success': self.success,
            'error_message': self.error_message,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class SampleDatabase(db.Model):
    """Pre-loaded sample databases"""
    __tablename__ = 'sample_databases'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), unique=True, nullable=False)
    display_name = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    database_type = db.Column(db.String(20))  # sqlite, mysql, postgresql
    schema_info = db.Column(db.Text)  # JSON schema information
    sample_queries = db.Column(db.Text)  # JSON array of sample queries
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'display_name': self.display_name,
            'description': self.description,
            'database_type': self.database_type,
            'schema_info': json.loads(self.schema_info) if self.schema_info else {},
            'sample_queries': json.loads(self.sample_queries) if self.sample_queries else []
        }

class UserProject(db.Model):
    """User's saved projects"""
    __tablename__ = 'user_projects'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    database_schema = db.Column(db.Text)  # JSON
    queries = db.Column(db.Text)  # JSON array
    visualizations = db.Column(db.Text)  # JSON
    is_public = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'title': self.title,
            'description': self.description,
            'database_schema': json.loads(self.database_schema) if self.database_schema else {},
            'queries': json.loads(self.queries) if self.queries else [],
            'visualizations': json.loads(self.visualizations) if self.visualizations else {},
            'is_public': self.is_public,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

class Achievement(db.Model):
    """Available achievements"""
    __tablename__ = 'achievements'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), unique=True, nullable=False)
    description = db.Column(db.Text)
    icon = db.Column(db.String(50))
    criteria = db.Column(db.Text)  # JSON criteria
    points = db.Column(db.Integer, default=0)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'icon': self.icon,
            'criteria': json.loads(self.criteria) if self.criteria else {},
            'points': self.points
        }

class UserAchievement(db.Model):
    """User's earned achievements"""
    __tablename__ = 'user_achievements'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    achievement_id = db.Column(db.Integer, db.ForeignKey('achievements.id'), nullable=False)
    earned_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    achievement = db.relationship('Achievement', backref='user_achievements')
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'achievement': self.achievement.to_dict() if self.achievement else None,
            'earned_at': self.earned_at.isoformat() if self.earned_at else None
        }

class GameChallenge(db.Model):
    """Game challenges and quests"""
    __tablename__ = 'game_challenges'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    game_type = db.Column(db.String(50))  # sql_quest, detective, speed_challenge, battle
    difficulty = db.Column(db.String(20))  # easy, medium, hard, expert
    story = db.Column(db.Text)  # Story/narrative for the challenge
    database_name = db.Column(db.String(100))
    question = db.Column(db.Text)
    expected_query = db.Column(db.Text)  # Expected SQL solution
    hints = db.Column(db.Text)  # JSON array of hints
    points = db.Column(db.Integer, default=100)
    time_limit = db.Column(db.Integer)  # Time limit in seconds (for speed challenges)
    order = db.Column(db.Integer, default=0)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'game_type': self.game_type,
            'difficulty': self.difficulty,
            'story': self.story,
            'database_name': self.database_name,
            'question': self.question,
            'hints': json.loads(self.hints) if self.hints else [],
            'points': self.points,
            'time_limit': self.time_limit,
            'order': self.order
        }

class GameProgress(db.Model):
    """User's game progress"""
    __tablename__ = 'game_progress'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    challenge_id = db.Column(db.Integer, db.ForeignKey('game_challenges.id'), nullable=False)
    completed = db.Column(db.Boolean, default=False)
    score = db.Column(db.Integer, default=0)
    time_taken = db.Column(db.Integer)  # Time taken in seconds
    attempts = db.Column(db.Integer, default=0)
    hints_used = db.Column(db.Integer, default=0)
    completed_at = db.Column(db.DateTime)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    challenge = db.relationship('GameChallenge', backref='progress_records')
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'challenge_id': self.challenge_id,
            'completed': self.completed,
            'score': self.score,
            'time_taken': self.time_taken,
            'attempts': self.attempts,
            'hints_used': self.hints_used,
            'completed_at': self.completed_at.isoformat() if self.completed_at else None,
            'challenge': self.challenge.to_dict() if self.challenge else None
        }

class DailyChallenge(db.Model):
    """Daily challenges for users"""
    __tablename__ = 'daily_challenges'
    
    id = db.Column(db.Integer, primary_key=True)
    challenge_id = db.Column(db.Integer, db.ForeignKey('game_challenges.id'), nullable=False)
    date = db.Column(db.Date, nullable=False, unique=True)
    bonus_points = db.Column(db.Integer, default=50)
    
    challenge = db.relationship('GameChallenge', backref='daily_challenges')
    
    def to_dict(self):
        return {
            'id': self.id,
            'challenge': self.challenge.to_dict() if self.challenge else None,
            'date': self.date.isoformat() if self.date else None,
            'bonus_points': self.bonus_points
        }

class Leaderboard(db.Model):
    """Leaderboard entries"""
    __tablename__ = 'leaderboard'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    category = db.Column(db.String(50))  # overall, weekly, monthly, game_type
    points = db.Column(db.Integer, default=0)
    rank = db.Column(db.Integer)
    period = db.Column(db.String(20))  # all_time, weekly, monthly
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    user = db.relationship('User', backref='leaderboard_entries')
    
    def to_dict(self):
        return {
            'id': self.id,
            'user': {
                'id': self.user.id,
                'username': self.user.username,
                'level': self.user.level,
                'rank': self.user.rank
            } if self.user else None,
            'category': self.category,
            'points': self.points,
            'rank': self.rank,
            'period': self.period
        }

class CustomDatabase(db.Model):
    """User-created custom databases"""
    __tablename__ = 'custom_databases'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    tables = db.relationship('CustomTable', backref='database', lazy=True, cascade='all, delete-orphan')
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'name': self.name,
            'description': self.description,
            'tables': [t.to_dict() for t in self.tables],
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

class CustomTable(db.Model):
    """Tables in custom databases"""
    __tablename__ = 'custom_tables'
    
    id = db.Column(db.Integer, primary_key=True)
    database_id = db.Column(db.Integer, db.ForeignKey('custom_databases.id'), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    x_position = db.Column(db.Integer, default=0)
    y_position = db.Column(db.Integer, default=0)
    
    columns = db.relationship('CustomColumn', 
                            foreign_keys='CustomColumn.table_id',
                            backref='table', 
                            lazy=True, 
                            cascade='all, delete-orphan')
    
    def to_dict(self):
        return {
            'id': self.id,
            'database_id': self.database_id,
            'name': self.name,
            'columns': [c.to_dict() for c in self.columns],
            'x_position': self.x_position,
            'y_position': self.y_position
        }

class CustomColumn(db.Model):
    """Columns in custom tables"""
    __tablename__ = 'custom_columns'
    
    id = db.Column(db.Integer, primary_key=True)
    table_id = db.Column(db.Integer, db.ForeignKey('custom_tables.id'), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    data_type = db.Column(db.String(50), nullable=False)
    is_primary_key = db.Column(db.Boolean, default=False)
    is_foreign_key = db.Column(db.Boolean, default=False)
    foreign_table_id = db.Column(db.Integer, db.ForeignKey('custom_tables.id'))
    foreign_column_id = db.Column(db.Integer)
    is_nullable = db.Column(db.Boolean, default=True)
    is_unique = db.Column(db.Boolean, default=False)
    default_value = db.Column(db.String(255))
    
    def to_dict(self):
        return {
            'id': self.id,
            'table_id': self.table_id,
            'name': self.name,
            'data_type': self.data_type,
            'is_primary_key': self.is_primary_key,
            'is_foreign_key': self.is_foreign_key,
            'foreign_table_id': self.foreign_table_id,
            'foreign_column_id': self.foreign_column_id,
            'is_nullable': self.is_nullable,
            'is_unique': self.is_unique,
            'default_value': self.default_value
        }


# ============================================================================
# MULTI-ROLE SYSTEM MODELS
# ============================================================================

class TeacherStudent(db.Model):
    """Links teachers to their students (M:N relationship)"""
    __tablename__ = 'teacher_students'
    
    id = db.Column(db.Integer, primary_key=True)
    teacher_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    student_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    linked_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    is_active = db.Column(db.Boolean, default=True, nullable=False)
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'teacher_id': self.teacher_id,
            'student_id': self.student_id,
            'linked_at': self.linked_at.isoformat() if self.linked_at else None,
            'is_active': self.is_active,
            'notes': self.notes,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }


class TeacherLinkRequest(db.Model):
    """Manages teacher-student link requests requiring admin approval"""
    __tablename__ = 'teacher_link_requests'
    
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    teacher_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    status = db.Column(db.String(20), default='pending', nullable=False)  # pending, approved, rejected, cancelled
    request_message = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    reviewed_by = db.Column(db.Integer, db.ForeignKey('users.id'))
    reviewed_at = db.Column(db.DateTime)
    rejection_reason = db.Column(db.Text)
    admin_notes = db.Column(db.Text)
    
    # Relationships
    student = db.relationship('User', foreign_keys=[student_id], backref='sent_link_requests')
    teacher = db.relationship('User', foreign_keys=[teacher_id], backref='received_link_requests')
    reviewer = db.relationship('User', foreign_keys=[reviewed_by], backref='reviewed_requests')
    
    def to_dict(self):
        return {
            'id': self.id,
            'student_id': self.student_id,
            'teacher_id': self.teacher_id,
            'status': self.status,
            'request_message': self.request_message,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'reviewed_by': self.reviewed_by,
            'reviewed_at': self.reviewed_at.isoformat() if self.reviewed_at else None,
            'rejection_reason': self.rejection_reason,
            'admin_notes': self.admin_notes
        }


class AuditLog(db.Model):
    """Tracks all important system actions for auditing and compliance"""
    __tablename__ = 'audit_log'
    
    id = db.Column(db.Integer, primary_key=True)
    action_type = db.Column(db.String(50), nullable=False)
    performed_by = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    target_user_id = db.Column(db.Integer, db.ForeignKey('users.id'))
    details = db.Column(db.Text)  # JSON string
    ip_address = db.Column(db.String(45))
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    severity = db.Column(db.String(20), default='info', nullable=False)  # info, warning, critical
    
    # Relationships
    performer = db.relationship('User', foreign_keys=[performed_by], backref='performed_actions')
    target = db.relationship('User', foreign_keys=[target_user_id], backref='targeted_actions')
    
    def to_dict(self):
        return {
            'id': self.id,
            'action_type': self.action_type,
            'performed_by': self.performed_by,
            'target_user_id': self.target_user_id,
            'details': json.loads(self.details) if self.details else {},
            'ip_address': self.ip_address,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'severity': self.severity
        }


class TeacherProfile(db.Model):
    """Extended profile information for teachers"""
    __tablename__ = 'teacher_profiles'
    
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), primary_key=True)
    department = db.Column(db.String(100))
    specialization = db.Column(db.String(200))
    max_students = db.Column(db.Integer, default=50, nullable=False)
    bio = db.Column(db.Text)
    is_accepting_students = db.Column(db.Boolean, default=True, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            'user_id': self.user_id,
            'department': self.department,
            'specialization': self.specialization,
            'max_students': self.max_students,
            'bio': self.bio,
            'is_accepting_students': self.is_accepting_students,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }


# ============================================================================
# ANALYTICS AND TRACKING MODELS
# These models demonstrate DBMS concepts: normalization, referential integrity
# ============================================================================

class ModuleAccess(db.Model):
    """Track when students access modules - demonstrates temporal data tracking"""
    __tablename__ = 'module_access'
    
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    module_id = db.Column(db.Integer, db.ForeignKey('modules.id', ondelete='CASCADE'), nullable=False)
    first_accessed_at = db.Column(db.DateTime, default=datetime.utcnow)
    last_accessed_at = db.Column(db.DateTime, default=datetime.utcnow)
    total_time_spent = db.Column(db.Integer, default=0)  # in seconds
    
    # Unique constraint to ensure one record per student-module pair
    __table_args__ = (db.UniqueConstraint('student_id', 'module_id', name='_student_module_uc'),)
    
    def to_dict(self):
        return {
            'id': self.id,
            'student_id': self.student_id,
            'module_id': self.module_id,
            'first_accessed_at': self.first_accessed_at.isoformat() if self.first_accessed_at else None,
            'last_accessed_at': self.last_accessed_at.isoformat() if self.last_accessed_at else None,
            'total_time_spent': self.total_time_spent
        }


class LessonProgress(db.Model):
    """Track lesson completion - demonstrates progress tracking"""
    __tablename__ = 'lesson_progress'
    
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    lesson_id = db.Column(db.Integer, db.ForeignKey('lessons.id', ondelete='CASCADE'), nullable=False)
    module_id = db.Column(db.Integer, db.ForeignKey('modules.id', ondelete='CASCADE'), nullable=False)
    started_at = db.Column(db.DateTime, default=datetime.utcnow)
    completed_at = db.Column(db.DateTime)
    is_completed = db.Column(db.Boolean, default=False)
    
    # Unique constraint
    __table_args__ = (db.UniqueConstraint('student_id', 'lesson_id', name='_student_lesson_uc'),)
    
    def to_dict(self):
        return {
            'id': self.id,
            'student_id': self.student_id,
            'lesson_id': self.lesson_id,
            'module_id': self.module_id,
            'started_at': self.started_at.isoformat() if self.started_at else None,
            'completed_at': self.completed_at.isoformat() if self.completed_at else None,
            'is_completed': self.is_completed
        }


class ExerciseAttempt(db.Model):
    """Track all exercise attempts - demonstrates audit trail"""
    __tablename__ = 'exercise_attempts'
    
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    exercise_id = db.Column(db.Integer, db.ForeignKey('exercises.id', ondelete='CASCADE'), nullable=False)
    lesson_id = db.Column(db.Integer, db.ForeignKey('lessons.id', ondelete='CASCADE'), nullable=False)
    module_id = db.Column(db.Integer, db.ForeignKey('modules.id', ondelete='CASCADE'), nullable=False)
    submitted_answer = db.Column(db.Text)
    is_correct = db.Column(db.Boolean, default=False)
    score_earned = db.Column(db.Integer, default=0)
    attempted_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'student_id': self.student_id,
            'exercise_id': self.exercise_id,
            'lesson_id': self.lesson_id,
            'module_id': self.module_id,
            'submitted_answer': self.submitted_answer,
            'is_correct': self.is_correct,
            'score_earned': self.score_earned,
            'attempted_at': self.attempted_at.isoformat() if self.attempted_at else None
        }


class ModuleCompletion(db.Model):
    """Track overall module completion status - demonstrates aggregation"""
    __tablename__ = 'module_completion'
    
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    module_id = db.Column(db.Integer, db.ForeignKey('modules.id', ondelete='CASCADE'), nullable=False)
    started_at = db.Column(db.DateTime, default=datetime.utcnow)
    completed_at = db.Column(db.DateTime)
    is_completed = db.Column(db.Boolean, default=False)
    total_score = db.Column(db.Integer, default=0)
    completion_percentage = db.Column(db.Float, default=0.0)
    
    # Unique constraint
    __table_args__ = (db.UniqueConstraint('student_id', 'module_id', name='_student_module_completion_uc'),)
    
    def to_dict(self):
        return {
            'id': self.id,
            'student_id': self.student_id,
            'module_id': self.module_id,
            'started_at': self.started_at.isoformat() if self.started_at else None,
            'completed_at': self.completed_at.isoformat() if self.completed_at else None,
            'is_completed': self.is_completed,
            'total_score': self.total_score,
            'completion_percentage': self.completion_percentage
        }
