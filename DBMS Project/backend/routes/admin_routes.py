"""
Admin-specific routes
Handles user management, link request approvals, and platform analytics
"""

from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, User, TeacherStudent, TeacherLinkRequest, AuditLog, Module, Lesson, Exercise
from middleware.auth_middleware import admin_required
from datetime import datetime
import json

admin_bp = Blueprint('admin', __name__, url_prefix='/api/admin')


@admin_bp.route('/dashboard', methods=['GET'])
@admin_required
def get_admin_dashboard(current_user):
    """Get admin dashboard statistics"""
    stats = {
        'users': {
            'total': User.query.count(),
            'students': User.query.filter_by(role='student').count(),
            'teachers': User.query.filter_by(role='teacher').count(),
            'admins': User.query.filter_by(role='admin').count(),
            'active': User.query.filter_by(is_active=True).count(),
            'inactive': User.query.filter_by(is_active=False).count()
        },
        'links': {
            'total': TeacherStudent.query.count(),
            'active': TeacherStudent.query.filter_by(is_active=True).count(),
            'inactive': TeacherStudent.query.filter_by(is_active=False).count()
        },
        'requests': {
            'pending': TeacherLinkRequest.query.filter_by(status='pending').count(),
            'approved': TeacherLinkRequest.query.filter_by(status='approved').count(),
            'rejected': TeacherLinkRequest.query.filter_by(status='rejected').count(),
            'cancelled': TeacherLinkRequest.query.filter_by(status='cancelled').count()
        },
        'content': {
            'modules': Module.query.count(),
            'lessons': Lesson.query.count(),
            'exercises': Exercise.query.count()
        }
    }
    
    return jsonify(stats), 200


@admin_bp.route('/users', methods=['GET'])
@admin_required
def get_all_users(current_user):
    """Get all users with filtering"""
    role = request.args.get('role')
    is_active = request.args.get('is_active')
    
    query = User.query
    
    if role:
        query = query.filter_by(role=role)
    if is_active is not None:
        query = query.filter_by(is_active=is_active.lower() == 'true')
    
    users = query.all()
    users_data = [user.to_dict() for user in users]
    
    return jsonify({
        'users': users_data,
        'total': len(users_data)
    }), 200


@admin_bp.route('/users/<int:user_id>', methods=['GET'])
@admin_required
def get_user_details(current_user, user_id):
    """Get detailed information about a specific user"""
    user = db.session.get(User, user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    # Get additional info based on role
    extra_data = {}
    
    if user.role == 'teacher':
        students = TeacherStudent.query.filter_by(teacher_id=user_id, is_active=True).count()
        extra_data['student_count'] = students
    elif user.role == 'student':
        teachers = TeacherStudent.query.filter_by(student_id=user_id, is_active=True).count()
        extra_data['teacher_count'] = teachers
    
    return jsonify({
        'user': user.to_dict(),
        **extra_data
    }), 200


@admin_bp.route('/users/<int:user_id>', methods=['PUT'])
@admin_required
def update_user(current_user, user_id):
    """Update user information"""
    user = db.session.get(User, user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    data = request.get_json()
    
    # Update allowed fields
    if 'role' in data and data['role'] in ['student', 'teacher', 'admin']:
        old_role = user.role
        user.role = data['role']
        
        # Log role change
        audit = AuditLog(
            action_type='user_role_changed',
            performed_by=current_user.id,
            target_user_id=user_id,
            details=json.dumps({'old_role': old_role, 'new_role': data['role']}),
            severity='warning'
        )
        db.session.add(audit)
    
    if 'is_active' in data:
        user.is_active = data['is_active']
        
        # Log activation/deactivation
        audit = AuditLog(
            action_type='user_status_changed',
            performed_by=current_user.id,
            target_user_id=user_id,
            details=json.dumps({'is_active': data['is_active']}),
            severity='warning'
        )
        db.session.add(audit)
    
    if 'email' in data:
        user.email = data['email']
    
    db.session.commit()
    
    return jsonify({
        'message': 'User updated successfully',
        'user': user.to_dict()
    }), 200


@admin_bp.route('/link-requests', methods=['GET'])
@admin_required
def get_link_requests(current_user):
    """Get all link requests with filtering"""
    status = request.args.get('status', 'pending')
    
    requests = TeacherLinkRequest.query.filter_by(status=status).order_by(
        TeacherLinkRequest.created_at.desc()
    ).all()
    
    requests_data = []
    for req in requests:
        student = db.session.get(User, req.student_id)
        teacher = db.session.get(User, req.teacher_id)
        reviewer = db.session.get(User, req.reviewed_by) if req.reviewed_by else None
        
        requests_data.append({
            'request': req.to_dict(),
            'student': student.to_dict() if student else None,
            'teacher': teacher.to_dict() if teacher else None,
            'reviewer': reviewer.to_dict() if reviewer else None
        })
    
    return jsonify({
        'requests': requests_data,
        'total': len(requests_data)
    }), 200


@admin_bp.route('/link-requests/<int:request_id>/approve', methods=['POST'])
@admin_required
def approve_link_request(current_user, request_id):
    """Approve a link request"""
    req = TeacherLinkRequest.query.filter_by(id=request_id, status='pending').first()
    if not req:
        return jsonify({'error': 'Request not found or already processed'}), 404
    
    data = request.get_json() or {}
    admin_notes = data.get('admin_notes', '')
    
    # Check if link already exists
    existing_link = TeacherStudent.query.filter_by(
        teacher_id=req.teacher_id,
        student_id=req.student_id
    ).first()
    
    if existing_link:
        if existing_link.is_active:
            return jsonify({'error': 'Link already exists'}), 400
        else:
            # Reactivate existing link
            existing_link.is_active = True
            link = existing_link
    else:
        # Create new link
        link = TeacherStudent(
            teacher_id=req.teacher_id,
            student_id=req.student_id,
            is_active=True
        )
        db.session.add(link)
    
    # Update request status
    req.status = 'approved'
    req.reviewed_by = current_user.id
    req.reviewed_at = datetime.utcnow()
    req.admin_notes = admin_notes
    
    db.session.commit()
    
    # Log action
    audit = AuditLog(
        action_type='link_request_approved',
        performed_by=current_user.id,
        target_user_id=req.student_id,
        details=json.dumps({
            'request_id': request_id,
            'teacher_id': req.teacher_id,
            'student_id': req.student_id
        }),
        severity='info'
    )
    db.session.add(audit)
    db.session.commit()
    
    return jsonify({
        'message': 'Request approved successfully',
        'link': link.to_dict()
    }), 200


@admin_bp.route('/link-requests/<int:request_id>/reject', methods=['POST'])
@admin_required
def reject_link_request(current_user, request_id):
    """Reject a link request"""
    req = TeacherLinkRequest.query.filter_by(id=request_id, status='pending').first()
    if not req:
        return jsonify({'error': 'Request not found or already processed'}), 404
    
    data = request.get_json()
    rejection_reason = data.get('rejection_reason', '')
    admin_notes = data.get('admin_notes', '')
    
    if not rejection_reason:
        return jsonify({'error': 'Rejection reason is required'}), 400
    
    # Update request status
    req.status = 'rejected'
    req.reviewed_by = current_user.id
    req.reviewed_at = datetime.utcnow()
    req.rejection_reason = rejection_reason
    req.admin_notes = admin_notes
    
    db.session.commit()
    
    # Log action
    audit = AuditLog(
        action_type='link_request_rejected',
        performed_by=current_user.id,
        target_user_id=req.student_id,
        details=json.dumps({
            'request_id': request_id,
            'reason': rejection_reason
        }),
        severity='warning'
    )
    db.session.add(audit)
    db.session.commit()
    
    return jsonify({
        'message': 'Request rejected successfully'
    }), 200


@admin_bp.route('/audit-logs', methods=['GET'])
@admin_required
def get_audit_logs(current_user):
    """Get audit logs with filtering"""
    limit = int(request.args.get('limit', 100))
    action_type = request.args.get('action_type')
    severity = request.args.get('severity')
    
    query = AuditLog.query
    
    if action_type:
        query = query.filter_by(action_type=action_type)
    if severity:
        query = query.filter_by(severity=severity)
    
    logs = query.order_by(AuditLog.created_at.desc()).limit(limit).all()
    logs_data = []
    
    for log in logs:
        performer = db.session.get(User, log.performed_by)
        target = db.session.get(User, log.target_user_id) if log.target_user_id else None
        
        logs_data.append({
            'log': log.to_dict(),
            'performer': performer.to_dict() if performer else None,
            'target': target.to_dict() if target else None
        })
    
    return jsonify({
        'logs': logs_data,
        'total': len(logs_data)
    }), 200


@admin_bp.route('/links', methods=['GET'])
@admin_required
def get_all_links(current_user):
    """Get all teacher-student links"""
    is_active = request.args.get('is_active')
    
    query = TeacherStudent.query
    if is_active is not None:
        query = query.filter_by(is_active=is_active.lower() == 'true')
    
    links = query.all()
    links_data = []
    
    for link in links:
        teacher = db.session.get(User, link.teacher_id)
        student = db.session.get(User, link.student_id)
        
        links_data.append({
            'link': link.to_dict(),
            'teacher': teacher.to_dict() if teacher else None,
            'student': student.to_dict() if student else None
        })
    
    return jsonify({
        'links': links_data,
        'total': len(links_data)
    }), 200
