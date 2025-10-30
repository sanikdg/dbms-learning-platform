"""
Student-specific routes
Handles student requests to link with teachers
"""

from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, User, TeacherStudent, TeacherLinkRequest, TeacherProfile, AuditLog
from middleware.auth_middleware import role_required, student_required
from datetime import datetime
import json

student_bp = Blueprint('student', __name__, url_prefix='/api/student')


@student_bp.route('/teachers', methods=['GET'])
@student_required
def get_available_teachers(current_user):
    """Get list of all available teachers"""
    teachers = User.query.filter_by(role='teacher', is_active=True).all()
    
    teachers_data = []
    for teacher in teachers:
        profile = TeacherProfile.query.filter_by(user_id=teacher.id).first()
        
        # Count current students
        current_students = TeacherStudent.query.filter_by(
            teacher_id=teacher.id,
            is_active=True
        ).count()
        
        # Check if already linked
        existing_link = TeacherStudent.query.filter_by(
            teacher_id=teacher.id,
            student_id=current_user.id,
            is_active=True
        ).first()
        
        # Check if pending request exists
        pending_request = TeacherLinkRequest.query.filter_by(
            teacher_id=teacher.id,
            student_id=current_user.id,
            status='pending'
        ).first()
        
        teachers_data.append({
            'teacher': teacher.to_dict(),
            'profile': profile.to_dict() if profile else None,
            'current_students': current_students,
            'is_linked': existing_link is not None,
            'has_pending_request': pending_request is not None
        })
    
    return jsonify({
        'teachers': teachers_data,
        'total': len(teachers_data)
    }), 200


@student_bp.route('/teachers/<int:teacher_id>/request', methods=['POST'])
@student_required
def request_teacher_link(current_user, teacher_id):
    """Request to link with a teacher"""
    data = request.get_json()
    message = data.get('message', '')
    
    # Check if teacher exists and is active
    teacher = User.query.filter_by(id=teacher_id, role='teacher', is_active=True).first()
    if not teacher:
        return jsonify({'error': 'Teacher not found'}), 404
    
    # Check if already linked
    existing_link = TeacherStudent.query.filter_by(
        teacher_id=teacher_id,
        student_id=current_user.id,
        is_active=True
    ).first()
    
    if existing_link:
        return jsonify({'error': 'Already linked to this teacher'}), 400
    
    # Check if pending request already exists
    pending_request = TeacherLinkRequest.query.filter_by(
        teacher_id=teacher_id,
        student_id=current_user.id,
        status='pending'
    ).first()
    
    if pending_request:
        return jsonify({'error': 'Request already pending'}), 400
    
    # Create new request
    new_request = TeacherLinkRequest(
        student_id=current_user.id,
        teacher_id=teacher_id,
        request_message=message,
        status='pending'
    )
    
    db.session.add(new_request)
    db.session.commit()
    
    # Log action
    audit = AuditLog(
        action_type='link_request_created',
        performed_by=current_user.id,
        target_user_id=teacher_id,
        details=json.dumps({'request_id': new_request.id, 'message_length': len(message)})
    )
    db.session.add(audit)
    db.session.commit()
    
    return jsonify({
        'message': 'Request sent successfully',
        'request': new_request.to_dict()
    }), 201


@student_bp.route('/requests', methods=['GET'])
@student_required
def get_my_requests(current_user):
    """Get all link requests made by this student"""
    requests = TeacherLinkRequest.query.filter_by(
        student_id=current_user.id
    ).order_by(TeacherLinkRequest.created_at.desc()).all()
    
    requests_data = []
    for req in requests:
        teacher = User.query.get(req.teacher_id)
        reviewer = User.query.get(req.reviewed_by) if req.reviewed_by else None
        
        requests_data.append({
            'request': req.to_dict(),
            'teacher': teacher.to_dict() if teacher else None,
            'reviewer': reviewer.to_dict() if reviewer else None
        })
    
    return jsonify({
        'requests': requests_data,
        'total': len(requests_data)
    }), 200


@student_bp.route('/requests/<int:request_id>/cancel', methods=['POST'])
@student_required
def cancel_request(current_user, request_id):
    """Cancel a pending link request"""
    req = TeacherLinkRequest.query.filter_by(
        id=request_id,
        student_id=current_user.id,
        status='pending'
    ).first()
    
    if not req:
        return jsonify({'error': 'Request not found or cannot be cancelled'}), 404
    
    req.status = 'cancelled'
    db.session.commit()
    
    # Log action
    audit = AuditLog(
        action_type='link_request_cancelled',
        performed_by=current_user.id,
        details=json.dumps({'request_id': request_id})
    )
    db.session.add(audit)
    db.session.commit()
    
    return jsonify({
        'message': 'Request cancelled successfully'
    }), 200


@student_bp.route('/teachers/my', methods=['GET'])
@student_required
def get_my_teachers(current_user):
    """Get all teachers linked to this student"""
    links = TeacherStudent.query.filter_by(
        student_id=current_user.id,
        is_active=True
    ).all()
    
    teachers_data = []
    for link in links:
        teacher = User.query.get(link.teacher_id)
        if teacher:
            profile = TeacherProfile.query.filter_by(user_id=teacher.id).first()
            
            teachers_data.append({
                'link_id': link.id,
                'teacher': teacher.to_dict(),
                'profile': profile.to_dict() if profile else None,
                'linked_at': link.linked_at.isoformat() if link.linked_at else None
            })
    
    return jsonify({
        'teachers': teachers_data,
        'total': len(teachers_data)
    }), 200
