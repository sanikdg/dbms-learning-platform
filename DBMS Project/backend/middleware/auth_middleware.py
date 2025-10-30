"""
Authentication and Authorization Middleware
Provides role-based access control decorators
"""

from functools import wraps
from flask import jsonify
from flask_jwt_extended import get_jwt_identity, verify_jwt_in_request
from models import User

def role_required(*allowed_roles):
    """
    Decorator to require specific roles for accessing an endpoint
    Usage: @role_required('admin', 'teacher')
    """
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            # Verify JWT token is present
            verify_jwt_in_request()
            
            # Get current user ID from JWT
            current_user_id = get_jwt_identity()
            
            # Get user from database
            from models import db
            user = db.session.get(User, int(current_user_id))
            
            if not user:
                return jsonify({'error': 'User not found'}), 404
            
            if not user.is_active:
                return jsonify({'error': 'User account is deactivated'}), 403
            
            # Check if user has required role
            if user.role not in allowed_roles:
                return jsonify({
                    'error': 'Insufficient permissions',
                    'required_roles': list(allowed_roles),
                    'your_role': user.role
                }), 403
            
            # Pass user object to the route function
            return fn(current_user=user, *args, **kwargs)
        
        return wrapper
    return decorator


def student_required(fn):
    """Decorator to require student role"""
    return role_required('student')(fn)


def teacher_required(fn):
    """Decorator to require teacher role"""
    return role_required('teacher')(fn)


def admin_required(fn):
    """Decorator to require admin role"""
    return role_required('admin')(fn)


def teacher_or_admin_required(fn):
    """Decorator to require teacher or admin role"""
    return role_required('teacher', 'admin')(fn)


def get_current_user():
    """
    Helper function to get the current authenticated user
    Returns User object or None
    """
    try:
        verify_jwt_in_request()
        current_user_id = get_jwt_identity()
        from models import db
        return db.session.get(User, int(current_user_id))
    except:
        return None


def check_user_access(user_id, current_user):
    """
    Check if current user has access to view/modify another user's data
    - Students can only access their own data
    - Teachers can access their linked students' data
    - Admins can access all data
    """
    if current_user.role == 'admin':
        return True
    
    if current_user.id == user_id:
        return True
    
    if current_user.role == 'teacher':
        # Check if the user is one of the teacher's students
        from models import TeacherStudent
        link = TeacherStudent.query.filter_by(
            teacher_id=current_user.id,
            student_id=user_id,
            is_active=True
        ).first()
        return link is not None
    
    return False
