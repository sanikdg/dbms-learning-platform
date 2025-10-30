"""
Teacher-specific routes
Handles teacher-student linking, student progress viewing, and content management
"""

from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, User, TeacherStudent, TeacherLinkRequest, TeacherProfile, UserProgress, QueryHistory, AuditLog
from middleware.auth_middleware import role_required, teacher_required, check_user_access
from datetime import datetime
import json
import traceback

teacher_bp = Blueprint('teacher', __name__, url_prefix='/api/teacher')


@teacher_bp.route('/profile', methods=['GET'])
@teacher_required
def get_teacher_profile(current_user):
    """Get teacher's profile"""
    try:
        print(f"\n=== GET TEACHER PROFILE ===")
        print(f"Teacher ID: {current_user.id}")
        print(f"Teacher Username: {current_user.username}")
        
        profile = TeacherProfile.query.filter_by(user_id=current_user.id).first()
        
        if not profile:
            print("No profile found, creating default...")
            # Create default profile if doesn't exist
            profile = TeacherProfile(user_id=current_user.id)
            db.session.add(profile)
            db.session.commit()
            print("Default profile created")
        else:
            print(f"Profile found for user_id: {profile.user_id}")
        
        response_data = {
            'user': current_user.to_dict(),
            'profile': profile.to_dict()
        }
        print("Returning profile data successfully")
        print(f"=== END PROFILE ===\n")
        
        return jsonify(response_data), 200
    except Exception as e:
        print(f"❌ ERROR in get_teacher_profile: {str(e)}")
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500


@teacher_bp.route('/profile', methods=['PUT'])
@teacher_required
def update_teacher_profile(current_user):
    """Update teacher's profile"""
    data = request.get_json()
    
    profile = TeacherProfile.query.filter_by(user_id=current_user.id).first()
    if not profile:
        profile = TeacherProfile(user_id=current_user.id)
        db.session.add(profile)
    
    # Update fields
    if 'department' in data:
        profile.department = data['department']
    if 'specialization' in data:
        profile.specialization = data['specialization']
    if 'max_students' in data:
        profile.max_students = data['max_students']
    if 'bio' in data:
        profile.bio = data['bio']
    if 'is_accepting_students' in data:
        profile.is_accepting_students = data['is_accepting_students']
    
    db.session.commit()
    
    # Log action
    audit = AuditLog(
        action_type='teacher_profile_updated',
        performed_by=current_user.id,
        details=json.dumps({'updated_fields': list(data.keys())})
    )
    db.session.add(audit)
    db.session.commit()
    
    return jsonify({
        'message': 'Profile updated successfully',
        'profile': profile.to_dict()
    }), 200


@teacher_bp.route('/students', methods=['GET'])
@teacher_required
def get_my_students(current_user):
    """Get all students linked to this teacher"""
    try:
        print(f"\n=== GET STUDENTS DEBUG ===")
        print(f"Teacher ID: {current_user.id}")
        print(f"Teacher Username: {current_user.username}")
        
        links = TeacherStudent.query.filter_by(
            teacher_id=current_user.id,
            is_active=True
        ).all()
        
        print(f"Found {len(links)} active links")
        
        students_data = []
        for link in links:
            print(f"Processing link {link.id}: teacher={link.teacher_id}, student={link.student_id}, active={link.is_active}")
            student = db.session.get(User, link.student_id)
            if student:
                print(f"  Student found: {student.username} (ID: {student.id})")
                # Get student's progress summary
                progress_count = UserProgress.query.filter_by(user_id=student.id).count()
                query_count = db.session.query(QueryHistory).filter_by(user_id=student.id).count()
                
                students_data.append({
                    'link_id': link.id,
                    'student': student.to_dict(),
                    'linked_at': link.linked_at.isoformat() if link.linked_at else None,
                    'notes': link.notes,
                    'progress_count': progress_count,
                    'query_count': query_count
                })
            else:
                print(f"  WARNING: Student {link.student_id} not found!")
        
        print(f"Returning {len(students_data)} students")
        print(f"=== END DEBUG ===\n")
        
        return jsonify({
            'students': students_data,
            'total': len(students_data)
        }), 200
    except Exception as e:
        print(f"❌ ERROR in get_my_students: {str(e)}")
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500


@teacher_bp.route('/students/<int:student_id>', methods=['GET'])
@teacher_required
def get_student_details(current_user, student_id):
    """Get detailed information about a specific student"""
    # Check if teacher has access to this student
    link = TeacherStudent.query.filter_by(
        teacher_id=current_user.id,
        student_id=student_id,
        is_active=True
    ).first()
    
    if not link:
        return jsonify({'error': 'Student not found or not linked to you'}), 404
    
    student = db.session.get(User, student_id)
    if not student:
        return jsonify({'error': 'Student not found'}), 404
    
    # Get student's progress
    progress = UserProgress.query.filter_by(user_id=student_id).all()
    progress_data = [p.to_dict() for p in progress]
    
    # Get student's query history
    queries = db.session.query(QueryHistory).filter_by(user_id=student_id).order_by(QueryHistory.created_at.desc()).limit(50).all()
    queries_data = [q.to_dict() for q in queries]
    
    return jsonify({
        'student': student.to_dict(),
        'link': link.to_dict(),
        'progress': progress_data,
        'recent_queries': queries_data
    }), 200


@teacher_bp.route('/students/<int:student_id>/notes', methods=['PUT'])
@teacher_required
def update_student_notes(current_user, student_id):
    """Update notes for a specific student"""
    data = request.get_json()
    notes = data.get('notes', '')
    
    link = TeacherStudent.query.filter_by(
        teacher_id=current_user.id,
        student_id=student_id,
        is_active=True
    ).first()
    
    if not link:
        return jsonify({'error': 'Student not found or not linked to you'}), 404
    
    link.notes = notes
    db.session.commit()
    
    # Log action
    audit = AuditLog(
        action_type='student_notes_updated',
        performed_by=current_user.id,
        target_user_id=student_id,
        details=json.dumps({'notes_length': len(notes)})
    )
    db.session.add(audit)
    db.session.commit()
    
    return jsonify({
        'message': 'Notes updated successfully',
        'link': link.to_dict()
    }), 200


@teacher_bp.route('/students/<int:student_id>/unlink', methods=['POST'])
@teacher_required
def unlink_student(current_user, student_id):
    """Unlink a student from this teacher"""
    link = TeacherStudent.query.filter_by(
        teacher_id=current_user.id,
        student_id=student_id,
        is_active=True
    ).first()
    
    if not link:
        return jsonify({'error': 'Student not found or not linked to you'}), 404
    
    link.is_active = False
    db.session.commit()
    
    # Log action
    audit = AuditLog(
        action_type='student_unlinked',
        performed_by=current_user.id,
        target_user_id=student_id,
        details=json.dumps({'link_id': link.id}),
        severity='warning'
    )
    db.session.add(audit)
    db.session.commit()
    
    return jsonify({
        'message': 'Student unlinked successfully'
    }), 200


@teacher_bp.route('/incoming-requests', methods=['GET'])
@teacher_required
def get_incoming_requests(current_user):
    """Get all pending link requests for this teacher"""
    requests = TeacherLinkRequest.query.filter_by(
        teacher_id=current_user.id,
        status='pending'
    ).order_by(TeacherLinkRequest.created_at.desc()).all()
    
    requests_data = []
    for req in requests:
        student = db.session.get(User, req.student_id)
        if student:
            requests_data.append({
                'request': req.to_dict(),
                'student': student.to_dict()
            })
    
    return jsonify({
        'requests': requests_data,
        'total': len(requests_data)
    }), 200


@teacher_bp.route('/analytics', methods=['GET'])
@teacher_required
def get_teacher_analytics(current_user):
    """Get analytics for teacher's class"""
    # Get all active students
    links = TeacherStudent.query.filter_by(
        teacher_id=current_user.id,
        is_active=True
    ).all()
    
    student_ids = [link.student_id for link in links]
    
    # Calculate analytics
    total_students = len(student_ids)
    
    # Only query if there are students
    if student_ids:
        total_progress = UserProgress.query.filter(UserProgress.user_id.in_(student_ids)).count()
        total_queries = db.session.query(QueryHistory).filter(QueryHistory.user_id.in_(student_ids)).count()
        
        # Get average score
        avg_score = db.session.query(db.func.avg(UserProgress.score)).filter(
            UserProgress.user_id.in_(student_ids)
        ).scalar() or 0
    else:
        total_progress = 0
        total_queries = 0
        avg_score = 0
    
    return jsonify({
        'total_students': total_students,
        'total_progress_entries': total_progress,
        'total_queries_submitted': total_queries,
        'average_score': round(float(avg_score), 2)
    }), 200
