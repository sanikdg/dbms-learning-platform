"""
Analytics Routes - Teacher Module Analytics
Demonstrates DBMS concepts: aggregation, joins, subqueries, and analytical queries
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import (db, Module, Lesson, Exercise, User, ModuleAccess, 
                   LessonProgress, ExerciseAttempt, ModuleCompletion)
from middleware.auth_middleware import teacher_required
from sqlalchemy import func, and_, or_
from datetime import datetime, timedelta

analytics_bp = Blueprint('analytics', __name__, url_prefix='/api/analytics')


@analytics_bp.route('/teacher/modules/overview', methods=['GET'])
@teacher_required
def get_teacher_modules_overview(current_user):
    """
    Get overview of all teacher's modules with analytics
    Demonstrates: Aggregation, COUNT, GROUP BY
    """
    try:
        # Get all modules by this teacher
        modules = Module.query.filter_by(teacher_id=current_user.id).all()
        
        overview_data = []
        for module in modules:
            # Count total students who accessed this module
            total_students = db.session.query(func.count(ModuleAccess.student_id.distinct()))\
                .filter(ModuleAccess.module_id == module.id)\
                .scalar() or 0
            
            # Count students who completed the module
            completed_students = db.session.query(func.count(ModuleCompletion.student_id))\
                .filter(and_(
                    ModuleCompletion.module_id == module.id,
                    ModuleCompletion.is_completed == True
                )).scalar() or 0
            
            # Count total exercises in this module
            total_exercises = db.session.query(func.count(Exercise.id))\
                .join(Lesson, Exercise.lesson_id == Lesson.id)\
                .filter(Lesson.module_id == module.id)\
                .scalar() or 0
            
            # Average completion percentage
            avg_completion = db.session.query(func.avg(ModuleCompletion.completion_percentage))\
                .filter(ModuleCompletion.module_id == module.id)\
                .scalar() or 0.0
            
            # Average score
            avg_score = db.session.query(func.avg(ModuleCompletion.total_score))\
                .filter(ModuleCompletion.module_id == module.id)\
                .scalar() or 0.0
            
            overview_data.append({
                'module_id': module.id,
                'module_title': module.title,
                'module_level': module.level,
                'is_published': module.is_published,
                'total_lessons': len(module.lessons),
                'total_exercises': total_exercises,
                'total_students_accessed': total_students,
                'students_completed': completed_students,
                'average_completion_percentage': round(avg_completion, 2),
                'average_score': round(avg_score, 2),
                'created_at': module.created_at.isoformat() if module.created_at else None
            })
        
        return jsonify({
            'total_modules': len(modules),
            'published_modules': len([m for m in modules if m.is_published]),
            'draft_modules': len([m for m in modules if not m.is_published]),
            'modules': overview_data
        }), 200
        
    except Exception as e:
        print(f"Error in get_teacher_modules_overview: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500


@analytics_bp.route('/teacher/modules/<int:module_id>/detailed', methods=['GET'])
@teacher_required
def get_module_detailed_analytics(current_user, module_id):
    """
    Get detailed analytics for a specific module
    Demonstrates: Complex joins, subqueries, aggregation
    """
    try:
        # Verify module ownership
        module = Module.query.filter_by(id=module_id, teacher_id=current_user.id).first()
        if not module:
            return jsonify({'error': 'Module not found or access denied'}), 404
        
        # Get all students who accessed this module
        students_data = db.session.query(
            User.id,
            User.username,
            User.email,
            ModuleAccess.first_accessed_at,
            ModuleAccess.last_accessed_at,
            ModuleAccess.total_time_spent,
            ModuleCompletion.completion_percentage,
            ModuleCompletion.total_score,
            ModuleCompletion.is_completed
        ).join(
            ModuleAccess, User.id == ModuleAccess.student_id
        ).outerjoin(
            ModuleCompletion, and_(
                User.id == ModuleCompletion.student_id,
                ModuleCompletion.module_id == module_id
            )
        ).filter(
            ModuleAccess.module_id == module_id
        ).all()
        
        students_list = []
        for student in students_data:
            students_list.append({
                'student_id': student[0],
                'student_name': student[1],
                'student_email': student[2],
                'first_accessed': student[3].isoformat() if student[3] else None,
                'last_accessed': student[4].isoformat() if student[4] else None,
                'time_spent_minutes': round(student[5] / 60, 2) if student[5] else 0,
                'completion_percentage': round(student[6], 2) if student[6] else 0,
                'total_score': student[7] or 0,
                'is_completed': student[8] or False
            })
        
        # Get lesson-wise completion rates
        lessons = Lesson.query.filter_by(module_id=module_id).all()
        lesson_analytics = []
        
        for lesson in lessons:
            # Count students who completed this lesson
            completed_count = db.session.query(func.count(LessonProgress.student_id))\
                .filter(and_(
                    LessonProgress.lesson_id == lesson.id,
                    LessonProgress.is_completed == True
                )).scalar() or 0
            
            # Count total exercises in this lesson
            exercise_count = len(lesson.exercises)
            
            # Average score for exercises in this lesson
            avg_exercise_score = db.session.query(func.avg(ExerciseAttempt.score_earned))\
                .join(Exercise, ExerciseAttempt.exercise_id == Exercise.id)\
                .filter(and_(
                    Exercise.lesson_id == lesson.id,
                    ExerciseAttempt.is_correct == True
                )).scalar() or 0
            
            lesson_analytics.append({
                'lesson_id': lesson.id,
                'lesson_title': lesson.title,
                'lesson_order': lesson.order,
                'exercise_count': exercise_count,
                'students_completed': completed_count,
                'average_exercise_score': round(avg_exercise_score, 2)
            })
        
        # Get exercise-wise performance
        exercises = db.session.query(Exercise)\
            .join(Lesson, Exercise.lesson_id == Lesson.id)\
            .filter(Lesson.module_id == module_id)\
            .all()
        
        exercise_analytics = []
        for exercise in exercises:
            # Total attempts
            total_attempts = db.session.query(func.count(ExerciseAttempt.id))\
                .filter(ExerciseAttempt.exercise_id == exercise.id)\
                .scalar() or 0
            
            # Correct attempts
            correct_attempts = db.session.query(func.count(ExerciseAttempt.id))\
                .filter(and_(
                    ExerciseAttempt.exercise_id == exercise.id,
                    ExerciseAttempt.is_correct == True
                )).scalar() or 0
            
            # Unique students who attempted
            unique_students = db.session.query(func.count(ExerciseAttempt.student_id.distinct()))\
                .filter(ExerciseAttempt.exercise_id == exercise.id)\
                .scalar() or 0
            
            success_rate = (correct_attempts / total_attempts * 100) if total_attempts > 0 else 0
            
            exercise_analytics.append({
                'exercise_id': exercise.id,
                'exercise_title': exercise.title,
                'difficulty': exercise.difficulty,
                'total_attempts': total_attempts,
                'correct_attempts': correct_attempts,
                'unique_students': unique_students,
                'success_rate': round(success_rate, 2)
            })
        
        return jsonify({
            'module': {
                'id': module.id,
                'title': module.title,
                'description': module.description,
                'level': module.level,
                'is_published': module.is_published
            },
            'summary': {
                'total_students': len(students_list),
                'total_lessons': len(lessons),
                'total_exercises': len(exercises),
                'average_completion': round(sum(s['completion_percentage'] for s in students_list) / len(students_list), 2) if students_list else 0
            },
            'students': students_list,
            'lessons': lesson_analytics,
            'exercises': exercise_analytics
        }), 200
        
    except Exception as e:
        print(f"Error in get_module_detailed_analytics: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500


@analytics_bp.route('/teacher/modules/<int:module_id>/student/<int:student_id>', methods=['GET'])
@teacher_required
def get_student_module_progress(current_user, module_id, student_id):
    """
    Get detailed progress of a specific student in a module
    Demonstrates: Multi-table joins, detailed tracking
    """
    try:
        # Verify module ownership
        module = Module.query.filter_by(id=module_id, teacher_id=current_user.id).first()
        if not module:
            return jsonify({'error': 'Module not found or access denied'}), 404
        
        # Get student info
        student = User.query.filter_by(id=student_id, role='student').first()
        if not student:
            return jsonify({'error': 'Student not found'}), 404
        
        # Get module access info
        module_access = ModuleAccess.query.filter_by(
            student_id=student_id,
            module_id=module_id
        ).first()
        
        # Get module completion info
        module_completion = ModuleCompletion.query.filter_by(
            student_id=student_id,
            module_id=module_id
        ).first()
        
        # Get lesson progress
        lesson_progress_data = []
        for lesson in module.lessons:
            progress = LessonProgress.query.filter_by(
                student_id=student_id,
                lesson_id=lesson.id
            ).first()
            
            lesson_progress_data.append({
                'lesson_id': lesson.id,
                'lesson_title': lesson.title,
                'lesson_order': lesson.order,
                'is_completed': progress.is_completed if progress else False,
                'started_at': progress.started_at.isoformat() if progress and progress.started_at else None,
                'completed_at': progress.completed_at.isoformat() if progress and progress.completed_at else None
            })
        
        # Get exercise attempts
        exercise_attempts_data = []
        exercises = db.session.query(Exercise)\
            .join(Lesson, Exercise.lesson_id == Lesson.id)\
            .filter(Lesson.module_id == module_id)\
            .all()
        
        for exercise in exercises:
            attempts = ExerciseAttempt.query.filter_by(
                student_id=student_id,
                exercise_id=exercise.id
            ).order_by(ExerciseAttempt.attempted_at.desc()).all()
            
            exercise_attempts_data.append({
                'exercise_id': exercise.id,
                'exercise_title': exercise.title,
                'difficulty': exercise.difficulty,
                'total_attempts': len(attempts),
                'best_score': max([a.score_earned for a in attempts]) if attempts else 0,
                'is_solved': any(a.is_correct for a in attempts),
                'attempts': [{
                    'attempted_at': a.attempted_at.isoformat(),
                    'is_correct': a.is_correct,
                    'score_earned': a.score_earned
                } for a in attempts[:5]]  # Last 5 attempts
            })
        
        return jsonify({
            'student': {
                'id': student.id,
                'username': student.username,
                'email': student.email
            },
            'module': {
                'id': module.id,
                'title': module.title
            },
            'access_info': {
                'first_accessed': module_access.first_accessed_at.isoformat() if module_access else None,
                'last_accessed': module_access.last_accessed_at.isoformat() if module_access else None,
                'time_spent_minutes': round(module_access.total_time_spent / 60, 2) if module_access else 0
            },
            'completion_info': {
                'is_completed': module_completion.is_completed if module_completion else False,
                'completion_percentage': module_completion.completion_percentage if module_completion else 0,
                'total_score': module_completion.total_score if module_completion else 0,
                'started_at': module_completion.started_at.isoformat() if module_completion else None,
                'completed_at': module_completion.completed_at.isoformat() if module_completion and module_completion.completed_at else None
            },
            'lesson_progress': lesson_progress_data,
            'exercise_attempts': exercise_attempts_data
        }), 200
        
    except Exception as e:
        print(f"Error in get_student_module_progress: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500


@analytics_bp.route('/teacher/dashboard/stats', methods=['GET'])
@teacher_required
def get_teacher_dashboard_stats(current_user):
    """
    Get overall statistics for teacher dashboard
    Demonstrates: Complex aggregations across multiple tables
    """
    try:
        # Total modules created
        total_modules = Module.query.filter_by(teacher_id=current_user.id).count()
        published_modules = Module.query.filter_by(teacher_id=current_user.id, is_published=True).count()
        
        # Total students reached (unique students who accessed any module)
        total_students = db.session.query(func.count(ModuleAccess.student_id.distinct()))\
            .join(Module, ModuleAccess.module_id == Module.id)\
            .filter(Module.teacher_id == current_user.id)\
            .scalar() or 0
        
        # Total lessons and exercises created
        total_lessons = db.session.query(func.count(Lesson.id))\
            .join(Module, Lesson.module_id == Module.id)\
            .filter(Module.teacher_id == current_user.id)\
            .scalar() or 0
        
        total_exercises = db.session.query(func.count(Exercise.id))\
            .join(Lesson, Exercise.lesson_id == Lesson.id)\
            .join(Module, Lesson.module_id == Module.id)\
            .filter(Module.teacher_id == current_user.id)\
            .scalar() or 0
        
        # Total exercise attempts across all modules
        total_attempts = db.session.query(func.count(ExerciseAttempt.id))\
            .join(Module, ExerciseAttempt.module_id == Module.id)\
            .filter(Module.teacher_id == current_user.id)\
            .scalar() or 0
        
        # Recent activity (last 7 days)
        week_ago = datetime.utcnow() - timedelta(days=7)
        recent_students = db.session.query(func.count(ModuleAccess.student_id.distinct()))\
            .join(Module, ModuleAccess.module_id == Module.id)\
            .filter(and_(
                Module.teacher_id == current_user.id,
                ModuleAccess.last_accessed_at >= week_ago
            )).scalar() or 0
        
        return jsonify({
            'modules': {
                'total': total_modules,
                'published': published_modules,
                'draft': total_modules - published_modules
            },
            'content': {
                'total_lessons': total_lessons,
                'total_exercises': total_exercises
            },
            'engagement': {
                'total_students_reached': total_students,
                'active_students_last_week': recent_students,
                'total_exercise_attempts': total_attempts
            }
        }), 200
        
    except Exception as e:
        print(f"Error in get_teacher_dashboard_stats: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500
