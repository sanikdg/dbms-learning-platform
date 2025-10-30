from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Module, Lesson, Exercise, UserProgress, User
from middleware.auth_middleware import teacher_required
from datetime import datetime

learning_bp = Blueprint('learning', __name__, url_prefix='/api/learning')

@learning_bp.route('/modules', methods=['GET'])
def get_modules():
    """Get all learning modules"""
    try:
        print(f"\n=== GET MODULES DEBUG ===")
        level = request.args.get('level')
        
        # Check if user is authenticated (teacher viewing their modules)
        from flask_jwt_extended import verify_jwt_in_request, get_jwt_identity
        from middleware.auth_middleware import get_current_user
        
        current_user = None
        try:
            verify_jwt_in_request(optional=True)
            current_user = get_current_user()
        except:
            pass
        
        query = Module.query
        
        # If teacher is logged in, show only their modules
        if current_user and current_user.role == 'teacher':
            query = query.filter_by(teacher_id=current_user.id)
            print(f"Filtering modules for teacher {current_user.id}")
        else:
            # For students/public, show only published modules
            query = query.filter_by(is_published=True)
            print(f"Showing published modules only")
        
        if level:
            query = query.filter_by(level=level)
        
        modules = query.order_by(Module.order).all()
        
        print(f"Found {len(modules)} modules")
        
        modules_data = []
        for m in modules:
            try:
                # Count lessons and exercises
                lesson_count = len(m.lessons) if m.lessons else 0
                exercise_count = sum(len(lesson.exercises) for lesson in m.lessons) if m.lessons else 0
                
                # Build dict manually to avoid relationship issues
                module_dict = {
                    'id': m.id,
                    'title': m.title,
                    'description': m.description,
                    'level': m.level,
                    'difficulty': m.level,  # Map level to difficulty for frontend
                    'learning_path': m.learning_path,
                    'order': m.order,
                    'estimated_time': m.estimated_time,
                    'is_published': m.is_published if m.is_published is not None else False,
                    'teacher_id': m.teacher_id,
                    'lesson_count': lesson_count,
                    'exercise_count': exercise_count,
                    'created_at': m.created_at.isoformat() if m.created_at else None
                }
                modules_data.append(module_dict)
                print(f"  Module {m.id}: {m.title} (published: {m.is_published})")
            except Exception as e:
                print(f"❌ Error converting module {m.id}: {str(e)}")
                import traceback
                traceback.print_exc()
        
        print(f"Returning {len(modules_data)} modules")
        print(f"=== END GET MODULES ===\n")
        
        return jsonify({
            'modules': modules_data
        }), 200
        
    except Exception as e:
        print(f"❌ ERROR in get_modules: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

@learning_bp.route('/modules/<int:module_id>', methods=['GET'])
def get_module(module_id):
    """Get specific module details"""
    try:
        module = Module.query.get(module_id)
        
        if not module:
            return jsonify({'error': 'Module not found'}), 404
        
        module_dict = module.to_dict()
        module_dict['lessons'] = [l.to_dict() for l in module.lessons]
        
        return jsonify({'module': module_dict}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@learning_bp.route('/lessons/<int:lesson_id>', methods=['GET'])
def get_lesson(lesson_id):
    """Get specific lesson details"""
    try:
        lesson = Lesson.query.get(lesson_id)
        
        if not lesson:
            return jsonify({'error': 'Lesson not found'}), 404
        
        lesson_dict = lesson.to_dict()
        lesson_dict['exercises'] = [e.to_dict() for e in lesson.exercises]
        
        return jsonify({'lesson': lesson_dict}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@learning_bp.route('/exercises/<int:exercise_id>', methods=['GET'])
def get_exercise(exercise_id):
    """Get specific exercise details"""
    try:
        exercise = Exercise.query.get(exercise_id)
        
        if not exercise:
            return jsonify({'error': 'Exercise not found'}), 404
        
        return jsonify({'exercise': exercise.to_dict()}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@learning_bp.route('/exercises/<int:exercise_id>/submit', methods=['POST'])
@jwt_required()
def submit_exercise(exercise_id):
    """Submit exercise solution"""
    try:
        user_id = int(get_jwt_identity())
        data = request.get_json()
        
        exercise = Exercise.query.get(exercise_id)
        if not exercise:
            return jsonify({'error': 'Exercise not found'}), 404
        
        # Check if solution is provided
        if not data.get('solution'):
            return jsonify({'error': 'Solution is required'}), 400
        
        # Simple validation - in production, you'd want more sophisticated checking
        user_solution = data['solution'].strip().upper()
        correct_solution = exercise.solution.strip().upper() if exercise.solution else ""
        
        is_correct = user_solution == correct_solution
        score = exercise.points if is_correct else 0
        
        # Save or update progress
        progress = UserProgress.query.filter_by(
            user_id=user_id,
            exercise_id=exercise_id
        ).first()
        
        if progress:
            progress.completed = is_correct
            progress.score = max(progress.score or 0, score)
            progress.completed_at = datetime.utcnow() if is_correct else None
        else:
            progress = UserProgress(
                user_id=user_id,
                exercise_id=exercise_id,
                lesson_id=exercise.lesson_id,
                completed=is_correct,
                score=score,
                completed_at=datetime.utcnow() if is_correct else None
            )
            db.session.add(progress)
        
        db.session.commit()
        
        return jsonify({
            'correct': is_correct,
            'score': score,
            'message': 'Correct! Well done!' if is_correct else 'Not quite right. Try again!',
            'solution': exercise.solution if not is_correct else None
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@learning_bp.route('/progress', methods=['GET'])
@jwt_required()
def get_progress():
    """Get user's learning progress"""
    try:
        user_id = int(get_jwt_identity())
        
        # Get all progress records
        progress_records = UserProgress.query.filter_by(user_id=user_id).all()
        
        # Calculate statistics
        total_exercises = Exercise.query.count()
        completed_exercises = len([p for p in progress_records if p.completed and p.exercise_id])
        total_score = sum([p.score for p in progress_records if p.score])
        
        # Get module-wise progress
        modules = Module.query.all()
        module_progress = []
        
        for module in modules:
            module_lessons = module.lessons
            total_lessons = len(module_lessons)
            completed_lessons = 0
            
            for lesson in module_lessons:
                lesson_exercises = lesson.exercises
                if lesson_exercises:
                    lesson_completed = all(
                        any(p.exercise_id == ex.id and p.completed for p in progress_records)
                        for ex in lesson_exercises
                    )
                    if lesson_completed:
                        completed_lessons += 1
            
            module_progress.append({
                'module_id': module.id,
                'module_title': module.title,
                'total_lessons': total_lessons,
                'completed_lessons': completed_lessons,
                'progress_percentage': (completed_lessons / total_lessons * 100) if total_lessons > 0 else 0
            })
        
        return jsonify({
            'total_exercises': total_exercises,
            'completed_exercises': completed_exercises,
            'total_score': total_score,
            'overall_progress': (completed_exercises / total_exercises * 100) if total_exercises > 0 else 0,
            'module_progress': module_progress,
            'recent_activities': [p.to_dict() for p in progress_records[-10:]]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@learning_bp.route('/progress/module/<int:module_id>', methods=['POST'])
@jwt_required()
def mark_module_complete(module_id):
    """Mark a module as completed"""
    try:
        user_id = int(get_jwt_identity())
        
        module = Module.query.get(module_id)
        if not module:
            return jsonify({'error': 'Module not found'}), 404
        
        # Check if progress already exists
        progress = UserProgress.query.filter_by(
            user_id=user_id,
            module_id=module_id
        ).first()
        
        if progress:
            progress.completed = True
            progress.completed_at = datetime.utcnow()
        else:
            progress = UserProgress(
                user_id=user_id,
                module_id=module_id,
                completed=True,
                completed_at=datetime.utcnow()
            )
            db.session.add(progress)
        
        db.session.commit()
        
        return jsonify({
            'message': 'Module marked as completed',
            'progress': progress.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


# ============================================================================
# TEACHER ENDPOINTS - Module Management
# ============================================================================

@learning_bp.route('/test-auth', methods=['GET'])
@teacher_required
def test_auth(current_user):
    """Test authentication"""
    return jsonify({
        'message': 'Auth working',
        'user_id': current_user.id,
        'username': current_user.username,
        'role': current_user.role
    }), 200


@learning_bp.route('/modules', methods=['POST'])
@teacher_required
def create_module(current_user):
    """Create a new module (teachers only)"""
    try:
        data = request.get_json()
        
        print(f"\n{'='*60}")
        print(f"CREATE MODULE DEBUG")
        print(f"{'='*60}")
        print(f"Teacher: {current_user.username} (ID: {current_user.id})")
        print(f"Data received: {data}")
        
        if not data.get('title'):
            print("❌ ERROR: Title is required")
            return jsonify({'error': 'Title is required'}), 400
        
        print(f"Creating module with title: {data['title']}")
        
        # Create module - using existing model fields
        module = Module(
            title=data['title'],
            description=data.get('description', ''),
            level=data.get('difficulty', 'beginner'),  # Map difficulty to level
            order=Module.query.count() + 1,
            is_published=data.get('is_published', False),
            teacher_id=current_user.id
        )
        
        print(f"Module object created, adding to session...")
        db.session.add(module)
        
        print(f"Committing to database...")
        db.session.commit()
        
        print(f"✅ Module created: ID={module.id}, Title={module.title}")
        
        # Build response manually to avoid to_dict() issues
        response_data = {
            'id': module.id,
            'title': module.title,
            'description': module.description,
            'level': module.level,
            'difficulty': module.level,
            'order': module.order,
            'is_published': module.is_published,
            'teacher_id': module.teacher_id,
            'lesson_count': 0,
            'exercise_count': 0
        }
        
        print(f"Returning response: {response_data}")
        print(f"{'='*60}\n")
        
        return jsonify({
            'message': 'Module created successfully',
            'module': response_data
        }), 201
        
    except Exception as e:
        print(f"\n{'='*60}")
        print(f"❌ ERROR CREATING MODULE")
        print(f"{'='*60}")
        print(f"Error: {str(e)}")
        print(f"Error type: {type(e).__name__}")
        import traceback
        print("Full traceback:")
        traceback.print_exc()
        print(f"{'='*60}\n")
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@learning_bp.route('/modules/<int:module_id>', methods=['PUT'])
@teacher_required
def update_module(current_user, module_id):
    """Update a module (teachers only)"""
    try:
        module = db.session.get(Module, module_id)
        
        if not module:
            return jsonify({'error': 'Module not found'}), 404
        
        # Verify the module belongs to the current teacher
        if module.teacher_id != current_user.id:
            return jsonify({'error': 'You can only update your own modules'}), 403
        
        data = request.get_json()
        
        # Update fields - map to existing model fields
        if 'title' in data:
            module.title = data['title']
        if 'description' in data:
            module.description = data['description']
        if 'difficulty' in data:
            module.level = data['difficulty']  # Map difficulty to level
        if 'is_published' in data:
            module.is_published = data['is_published']
        
        db.session.commit()
        
        # Build response manually
        response_data = {
            'id': module.id,
            'title': module.title,
            'description': module.description,
            'level': module.level,
            'difficulty': module.level,
            'is_published': module.is_published,
            'teacher_id': module.teacher_id,
            'lesson_count': len(module.lessons) if module.lessons else 0,
            'exercise_count': sum(len(lesson.exercises) for lesson in module.lessons) if module.lessons else 0
        }
        
        return jsonify({
            'message': 'Module updated successfully',
            'module': response_data
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@learning_bp.route('/modules/<int:module_id>', methods=['DELETE'])
@teacher_required
def delete_module(current_user, module_id):
    """Delete a module (teachers only)"""
    try:
        module = db.session.get(Module, module_id)
        
        if not module:
            return jsonify({'error': 'Module not found'}), 404
        
        # Verify the module belongs to the current teacher
        if module.teacher_id != current_user.id:
            return jsonify({'error': 'You can only delete your own modules'}), 403
        
        db.session.delete(module)
        db.session.commit()
        
        return jsonify({'message': 'Module deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@learning_bp.route('/modules/<int:module_id>/lessons', methods=['GET'])
def get_module_lessons(module_id):
    """Get all lessons for a module"""
    try:
        module = db.session.get(Module, module_id)
        
        if not module:
            return jsonify({'error': 'Module not found'}), 404
        
        lessons = Lesson.query.filter_by(module_id=module_id).order_by(Lesson.order).all()
        
        return jsonify({
            'lessons': [l.to_dict() for l in lessons]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@learning_bp.route('/modules/<int:module_id>/lessons', methods=['POST'])
@teacher_required
def create_lesson(current_user, module_id):
    """Create a new lesson in a module (teachers only)"""
    try:
        module = db.session.get(Module, module_id)
        
        if not module:
            return jsonify({'error': 'Module not found'}), 404
        
        data = request.get_json()
        
        if not data.get('title'):
            return jsonify({'error': 'Title is required'}), 400
        
        # Create lesson
        lesson = Lesson(
            module_id=module_id,
            title=data['title'],
            content=data.get('content', ''),
            order=data.get('order', Lesson.query.filter_by(module_id=module_id).count())
        )
        
        db.session.add(lesson)
        db.session.commit()
        
        return jsonify({
            'message': 'Lesson created successfully',
            'lesson': lesson.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@learning_bp.route('/lessons/<int:lesson_id>', methods=['PUT'])
@teacher_required
def update_lesson(current_user, lesson_id):
    """Update a lesson (teachers only)"""
    try:
        lesson = db.session.get(Lesson, lesson_id)
        
        if not lesson:
            return jsonify({'error': 'Lesson not found'}), 404
        
        data = request.get_json()
        
        # Update fields
        if 'title' in data:
            lesson.title = data['title']
        if 'content' in data:
            lesson.content = data['content']
        if 'order' in data:
            lesson.order = data['order']
        
        db.session.commit()
        
        return jsonify({
            'message': 'Lesson updated successfully',
            'lesson': lesson.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@learning_bp.route('/lessons/<int:lesson_id>', methods=['DELETE'])
@teacher_required
def delete_lesson(current_user, lesson_id):
    """Delete a lesson (teachers only)"""
    try:
        lesson = db.session.get(Lesson, lesson_id)
        
        if not lesson:
            return jsonify({'error': 'Lesson not found'}), 404
        
        db.session.delete(lesson)
        db.session.commit()
        
        return jsonify({'message': 'Lesson deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

