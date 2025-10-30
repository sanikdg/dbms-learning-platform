"""
Student Learning Routes - Enhanced with Analytics Tracking
Demonstrates: Student interaction with modules, automatic progress tracking
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import (db, Module, Lesson, Exercise, User, ModuleAccess, 
                   LessonProgress, ExerciseAttempt, ModuleCompletion)
from middleware.auth_middleware import student_required
from sqlalchemy import func, and_
from datetime import datetime

student_learning_bp = Blueprint('student_learning', __name__, url_prefix='/api/student/learning')


@student_learning_bp.route('/modules', methods=['GET'])
@jwt_required()
def get_available_modules():
    """
    Get all published modules available to students
    Demonstrates: Filtering, role-based access
    """
    try:
        user_id = int(get_jwt_identity())
        user = User.query.get(user_id)
        
        # Get only published modules
        modules = Module.query.filter_by(is_published=True).order_by(Module.order).all()
        
        modules_data = []
        for module in modules:
            # Check if student has accessed this module
            access = ModuleAccess.query.filter_by(
                student_id=user_id,
                module_id=module.id
            ).first()
            
            # Get completion status
            completion = ModuleCompletion.query.filter_by(
                student_id=user_id,
                module_id=module.id
            ).first()
            
            # Count lessons and exercises
            lesson_count = len(module.lessons)
            exercise_count = sum(len(lesson.exercises) for lesson in module.lessons)
            
            # Get teacher info
            teacher = User.query.get(module.teacher_id) if module.teacher_id else None
            
            modules_data.append({
                'id': module.id,
                'title': module.title,
                'description': module.description,
                'level': module.level,
                'learning_path': module.learning_path,
                'estimated_time': module.estimated_time,
                'lesson_count': lesson_count,
                'exercise_count': exercise_count,
                'teacher': {
                    'id': teacher.id,
                    'name': teacher.username
                } if teacher else None,
                'my_progress': {
                    'has_started': access is not None,
                    'completion_percentage': completion.completion_percentage if completion else 0,
                    'is_completed': completion.is_completed if completion else False,
                    'total_score': completion.total_score if completion else 0
                }
            })
        
        return jsonify({
            'modules': modules_data,
            'total_available': len(modules_data)
        }), 200
        
    except Exception as e:
        print(f"Error in get_available_modules: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500


@student_learning_bp.route('/modules/<int:module_id>', methods=['GET'])
@jwt_required()
def get_module_details(module_id):
    """
    Get detailed module information with lessons and track access
    Demonstrates: Automatic tracking, INSERT ON CONFLICT
    """
    try:
        user_id = int(get_jwt_identity())
        
        # Get module
        module = Module.query.filter_by(id=module_id, is_published=True).first()
        if not module:
            return jsonify({'error': 'Module not found or not published'}), 404
        
        # Track module access (create or update)
        access = ModuleAccess.query.filter_by(
            student_id=user_id,
            module_id=module_id
        ).first()
        
        if access:
            # Update last accessed time
            access.last_accessed_at = datetime.utcnow()
        else:
            # Create new access record
            access = ModuleAccess(
                student_id=user_id,
                module_id=module_id,
                first_accessed_at=datetime.utcnow(),
                last_accessed_at=datetime.utcnow()
            )
            db.session.add(access)
        
        # Create or get module completion record
        completion = ModuleCompletion.query.filter_by(
            student_id=user_id,
            module_id=module_id
        ).first()
        
        if not completion:
            completion = ModuleCompletion(
                student_id=user_id,
                module_id=module_id,
                started_at=datetime.utcnow()
            )
            db.session.add(completion)
        
        db.session.commit()
        
        # Get lessons with progress
        lessons_data = []
        for lesson in module.lessons:
            # Get lesson progress
            lesson_progress = LessonProgress.query.filter_by(
                student_id=user_id,
                lesson_id=lesson.id
            ).first()
            
            # Count exercises
            exercise_count = len(lesson.exercises)
            
            # Count completed exercises
            completed_exercises = db.session.query(func.count(ExerciseAttempt.exercise_id.distinct()))\
                .join(Exercise, ExerciseAttempt.exercise_id == Exercise.id)\
                .filter(and_(
                    Exercise.lesson_id == lesson.id,
                    ExerciseAttempt.student_id == user_id,
                    ExerciseAttempt.is_correct == True
                )).scalar() or 0
            
            lessons_data.append({
                'id': lesson.id,
                'title': lesson.title,
                'content': lesson.content,
                'code_examples': lesson.code_examples,
                'order': lesson.order,
                'estimated_time': lesson.estimated_time,
                'exercise_count': exercise_count,
                'my_progress': {
                    'is_started': lesson_progress is not None,
                    'is_completed': lesson_progress.is_completed if lesson_progress else False,
                    'completed_exercises': completed_exercises,
                    'completion_percentage': (completed_exercises / exercise_count * 100) if exercise_count > 0 else 0
                }
            })
        
        # Get teacher info
        teacher = User.query.get(module.teacher_id) if module.teacher_id else None
        
        return jsonify({
            'module': {
                'id': module.id,
                'title': module.title,
                'description': module.description,
                'level': module.level,
                'learning_path': module.learning_path,
                'estimated_time': module.estimated_time,
                'teacher': {
                    'id': teacher.id,
                    'name': teacher.username,
                    'email': teacher.email
                } if teacher else None
            },
            'lessons': lessons_data,
            'my_progress': {
                'completion_percentage': completion.completion_percentage,
                'total_score': completion.total_score,
                'is_completed': completion.is_completed,
                'started_at': completion.started_at.isoformat() if completion.started_at else None
            }
        }), 200
        
    except Exception as e:
        db.session.rollback()
        print(f"Error in get_module_details: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500


@student_learning_bp.route('/lessons/<int:lesson_id>', methods=['GET'])
@jwt_required()
def get_lesson_details(lesson_id):
    """
    Get lesson details with exercises and track progress
    Demonstrates: Nested data retrieval, progress tracking
    """
    try:
        user_id = int(get_jwt_identity())
        
        # Get lesson
        lesson = Lesson.query.get(lesson_id)
        if not lesson:
            return jsonify({'error': 'Lesson not found'}), 404
        
        # Verify module is published
        module = Module.query.get(lesson.module_id)
        if not module or not module.is_published:
            return jsonify({'error': 'Lesson not accessible'}), 403
        
        # Track lesson progress (create or update)
        lesson_progress = LessonProgress.query.filter_by(
            student_id=user_id,
            lesson_id=lesson_id
        ).first()
        
        if not lesson_progress:
            lesson_progress = LessonProgress(
                student_id=user_id,
                lesson_id=lesson_id,
                module_id=lesson.module_id,
                started_at=datetime.utcnow()
            )
            db.session.add(lesson_progress)
            db.session.commit()
        
        # Get exercises with attempt history
        exercises_data = []
        for exercise in lesson.exercises:
            # Get student's attempts for this exercise
            attempts = ExerciseAttempt.query.filter_by(
                student_id=user_id,
                exercise_id=exercise.id
            ).order_by(ExerciseAttempt.attempted_at.desc()).all()
            
            # Check if solved
            is_solved = any(attempt.is_correct for attempt in attempts)
            best_score = max([a.score_earned for a in attempts]) if attempts else 0
            
            exercises_data.append({
                'id': exercise.id,
                'title': exercise.title,
                'description': exercise.description,
                'difficulty': exercise.difficulty,
                'question': exercise.question,
                'hints': exercise.hints,
                'points': exercise.points,
                'my_attempts': {
                    'total_attempts': len(attempts),
                    'is_solved': is_solved,
                    'best_score': best_score,
                    'last_attempt': attempts[0].attempted_at.isoformat() if attempts else None
                }
            })
        
        return jsonify({
            'lesson': {
                'id': lesson.id,
                'module_id': lesson.module_id,
                'title': lesson.title,
                'content': lesson.content,
                'code_examples': lesson.code_examples,
                'order': lesson.order,
                'estimated_time': lesson.estimated_time
            },
            'exercises': exercises_data,
            'my_progress': {
                'is_completed': lesson_progress.is_completed,
                'started_at': lesson_progress.started_at.isoformat() if lesson_progress.started_at else None,
                'completed_at': lesson_progress.completed_at.isoformat() if lesson_progress.completed_at else None
            }
        }), 200
        
    except Exception as e:
        db.session.rollback()
        print(f"Error in get_lesson_details: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500


@student_learning_bp.route('/exercises/<int:exercise_id>/submit', methods=['POST'])
@jwt_required()
def submit_exercise_solution(exercise_id):
    """
    Submit exercise solution with comprehensive tracking
    Demonstrates: Transaction management, cascading updates
    """
    try:
        user_id = int(get_jwt_identity())
        data = request.get_json()
        
        # Get exercise
        exercise = Exercise.query.get(exercise_id)
        if not exercise:
            return jsonify({'error': 'Exercise not found'}), 404
        
        # Get lesson and module
        lesson = Lesson.query.get(exercise.lesson_id)
        module = Module.query.get(lesson.module_id)
        
        # Verify module is published
        if not module.is_published:
            return jsonify({'error': 'Module not accessible'}), 403
        
        # Validate solution
        if not data.get('solution'):
            return jsonify({'error': 'Solution is required'}), 400
        
        user_solution = data['solution'].strip().upper()
        correct_solution = exercise.solution.strip().upper() if exercise.solution else ""
        
        is_correct = user_solution == correct_solution
        score_earned = exercise.points if is_correct else 0
        
        # Record attempt
        attempt = ExerciseAttempt(
            student_id=user_id,
            exercise_id=exercise_id,
            lesson_id=lesson.id,
            module_id=module.id,
            submitted_answer=data['solution'],
            is_correct=is_correct,
            score_earned=score_earned,
            attempted_at=datetime.utcnow()
        )
        db.session.add(attempt)
        
        # Update UserProgress (legacy table)
        progress = UserProgress.query.filter_by(
            user_id=user_id,
            exercise_id=exercise_id
        ).first()
        
        if progress:
            if is_correct:
                progress.completed = True
                progress.score = max(progress.score or 0, score_earned)
                progress.completed_at = datetime.utcnow()
        else:
            progress = UserProgress(
                user_id=user_id,
                exercise_id=exercise_id,
                lesson_id=lesson.id,
                module_id=module.id,
                completed=is_correct,
                score=score_earned,
                completed_at=datetime.utcnow() if is_correct else None
            )
            db.session.add(progress)
        
        # Check if all exercises in lesson are completed
        all_exercises_in_lesson = Exercise.query.filter_by(lesson_id=lesson.id).all()
        completed_exercises = db.session.query(func.count(ExerciseAttempt.exercise_id.distinct()))\
            .join(Exercise, ExerciseAttempt.exercise_id == Exercise.id)\
            .filter(and_(
                Exercise.lesson_id == lesson.id,
                ExerciseAttempt.student_id == user_id,
                ExerciseAttempt.is_correct == True
            )).scalar() or 0
        
        # Update lesson progress if all exercises completed
        lesson_progress = LessonProgress.query.filter_by(
            student_id=user_id,
            lesson_id=lesson.id
        ).first()
        
        if lesson_progress and completed_exercises == len(all_exercises_in_lesson):
            lesson_progress.is_completed = True
            lesson_progress.completed_at = datetime.utcnow()
        
        # Update module completion percentage
        module_completion = ModuleCompletion.query.filter_by(
            student_id=user_id,
            module_id=module.id
        ).first()
        
        if module_completion:
            # Calculate total exercises in module
            total_exercises = db.session.query(func.count(Exercise.id))\
                .join(Lesson, Exercise.lesson_id == Lesson.id)\
                .filter(Lesson.module_id == module.id)\
                .scalar() or 1
            
            # Calculate completed exercises in module
            completed_in_module = db.session.query(func.count(ExerciseAttempt.exercise_id.distinct()))\
                .join(Exercise, ExerciseAttempt.exercise_id == Exercise.id)\
                .join(Lesson, Exercise.lesson_id == Lesson.id)\
                .filter(and_(
                    Lesson.module_id == module.id,
                    ExerciseAttempt.student_id == user_id,
                    ExerciseAttempt.is_correct == True
                )).scalar() or 0
            
            # Calculate total score
            total_score = db.session.query(func.sum(ExerciseAttempt.score_earned))\
                .join(Exercise, ExerciseAttempt.exercise_id == Exercise.id)\
                .join(Lesson, Exercise.lesson_id == Lesson.id)\
                .filter(and_(
                    Lesson.module_id == module.id,
                    ExerciseAttempt.student_id == user_id,
                    ExerciseAttempt.is_correct == True
                )).scalar() or 0
            
            module_completion.completion_percentage = (completed_in_module / total_exercises * 100)
            module_completion.total_score = total_score
            
            # Mark as completed if 100%
            if module_completion.completion_percentage >= 100:
                module_completion.is_completed = True
                module_completion.completed_at = datetime.utcnow()
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'is_correct': is_correct,
            'score_earned': score_earned,
            'message': 'Excellent work! Correct answer!' if is_correct else 'Not quite right. Try again!',
            'solution': exercise.solution if not is_correct else None,
            'progress_updated': {
                'lesson_completed': lesson_progress.is_completed if lesson_progress else False,
                'module_completion_percentage': module_completion.completion_percentage if module_completion else 0
            }
        }), 200
        
    except Exception as e:
        db.session.rollback()
        print(f"Error in submit_exercise_solution: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500


@student_learning_bp.route('/my-progress', methods=['GET'])
@jwt_required()
def get_my_overall_progress():
    """
    Get student's overall learning progress
    Demonstrates: Aggregation, statistical queries
    """
    try:
        user_id = int(get_jwt_identity())
        
        # Get all modules student has accessed
        accessed_modules = db.session.query(
            Module.id,
            Module.title,
            Module.level,
            ModuleCompletion.completion_percentage,
            ModuleCompletion.total_score,
            ModuleCompletion.is_completed,
            ModuleAccess.first_accessed_at,
            ModuleAccess.last_accessed_at
        ).join(
            ModuleAccess, Module.id == ModuleAccess.module_id
        ).outerjoin(
            ModuleCompletion, and_(
                Module.id == ModuleCompletion.module_id,
                ModuleCompletion.student_id == user_id
            )
        ).filter(
            ModuleAccess.student_id == user_id
        ).all()
        
        modules_progress = []
        for module in accessed_modules:
            modules_progress.append({
                'module_id': module[0],
                'module_title': module[1],
                'level': module[2],
                'completion_percentage': round(module[3], 2) if module[3] else 0,
                'total_score': module[4] or 0,
                'is_completed': module[5] or False,
                'first_accessed': module[6].isoformat() if module[6] else None,
                'last_accessed': module[7].isoformat() if module[7] else None
            })
        
        # Overall statistics
        total_modules_accessed = len(modules_progress)
        completed_modules = len([m for m in modules_progress if m['is_completed']])
        total_score = sum(m['total_score'] for m in modules_progress)
        avg_completion = sum(m['completion_percentage'] for m in modules_progress) / total_modules_accessed if total_modules_accessed > 0 else 0
        
        # Total exercises attempted and solved
        total_attempts = ExerciseAttempt.query.filter_by(student_id=user_id).count()
        solved_exercises = db.session.query(func.count(ExerciseAttempt.exercise_id.distinct()))\
            .filter(and_(
                ExerciseAttempt.student_id == user_id,
                ExerciseAttempt.is_correct == True
            )).scalar() or 0
        
        return jsonify({
            'summary': {
                'total_modules_accessed': total_modules_accessed,
                'completed_modules': completed_modules,
                'in_progress_modules': total_modules_accessed - completed_modules,
                'total_score': total_score,
                'average_completion': round(avg_completion, 2),
                'total_exercise_attempts': total_attempts,
                'exercises_solved': solved_exercises
            },
            'modules': modules_progress
        }), 200
        
    except Exception as e:
        print(f"Error in get_my_overall_progress: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500
