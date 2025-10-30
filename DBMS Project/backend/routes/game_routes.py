from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, User, GameChallenge, GameProgress, DailyChallenge, Leaderboard, Achievement, UserAchievement
from datetime import datetime, date, timedelta
from services.query_executor import QueryExecutor
from flask import current_app
import json

game_bp = Blueprint('game', __name__, url_prefix='/api/game')

@game_bp.route('/challenges', methods=['GET'])
@jwt_required()
def get_challenges():
    """Get all game challenges"""
    try:
        game_type = request.args.get('game_type')
        difficulty = request.args.get('difficulty')
        
        query = GameChallenge.query.filter_by(is_active=True)
        
        if game_type:
            query = query.filter_by(game_type=game_type)
        if difficulty:
            query = query.filter_by(difficulty=difficulty)
        
        challenges = query.order_by(GameChallenge.order).all()
        
        return jsonify({
            'challenges': [c.to_dict() for c in challenges]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@game_bp.route('/challenges/<int:challenge_id>', methods=['GET'])
@jwt_required()
def get_challenge(challenge_id):
    """Get specific challenge details"""
    try:
        user_id = int(get_jwt_identity())
        challenge = GameChallenge.query.get(challenge_id)
        
        if not challenge:
            return jsonify({'error': 'Challenge not found'}), 404
        
        # Get user's progress on this challenge
        progress = GameProgress.query.filter_by(
            user_id=user_id,
            challenge_id=challenge_id
        ).first()
        
        challenge_dict = challenge.to_dict()
        challenge_dict['user_progress'] = progress.to_dict() if progress else None
        
        return jsonify({'challenge': challenge_dict}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@game_bp.route('/challenges/<int:challenge_id>/submit', methods=['POST'])
@jwt_required()
def submit_challenge(challenge_id):
    """Submit solution for a challenge"""
    try:
        user_id = int(get_jwt_identity())
        data = request.get_json()
        
        challenge = GameChallenge.query.get(challenge_id)
        if not challenge:
            return jsonify({'error': 'Challenge not found'}), 404
        
        user_query = data.get('query', '').strip()
        time_taken = data.get('time_taken', 0)
        
        if not user_query:
            return jsonify({'error': 'Query is required'}), 400
        
        # Execute the query
        executor = QueryExecutor(current_app.config)
        result = executor.execute_query(user_query, 'sqlite', challenge.database_name)
        
        # Get expected result
        expected_result = executor.execute_query(challenge.expected_query, 'sqlite', challenge.database_name)
        
        # Compare results
        is_correct = False
        if result.get('success') and expected_result.get('success'):
            # Simple comparison - can be made more sophisticated
            is_correct = result.get('data') == expected_result.get('data')
        
        # Calculate score
        score = 0
        if is_correct:
            score = challenge.points
            # Bonus for speed (if time limit exists)
            if challenge.time_limit and time_taken < challenge.time_limit:
                speed_bonus = int((challenge.time_limit - time_taken) / challenge.time_limit * 50)
                score += speed_bonus
        
        # Update or create progress
        progress = GameProgress.query.filter_by(
            user_id=user_id,
            challenge_id=challenge_id
        ).first()
        
        if progress:
            progress.attempts += 1
            if is_correct and not progress.completed:
                progress.completed = True
                progress.score = max(progress.score, score)
                progress.time_taken = time_taken
                progress.completed_at = datetime.utcnow()
        else:
            progress = GameProgress(
                user_id=user_id,
                challenge_id=challenge_id,
                completed=is_correct,
                score=score if is_correct else 0,
                time_taken=time_taken if is_correct else None,
                attempts=1,
                completed_at=datetime.utcnow() if is_correct else None
            )
            db.session.add(progress)
        
        # Update user points and level if correct
        if is_correct:
            user = User.query.get(user_id)
            user.total_points += score
            
            # Update level based on points
            new_level = (user.total_points // 1000) + 1
            if new_level > user.level:
                user.level = new_level
            
            # Update rank
            if user.total_points >= 10000:
                user.rank = 'Master'
            elif user.total_points >= 5000:
                user.rank = 'Expert'
            elif user.total_points >= 2000:
                user.rank = 'Advanced'
            elif user.total_points >= 500:
                user.rank = 'Intermediate'
            else:
                user.rank = 'Beginner'
            
            # Update streak
            today = date.today()
            if user.last_activity_date:
                days_diff = (today - user.last_activity_date).days
                if days_diff == 1:
                    user.current_streak += 1
                elif days_diff > 1:
                    user.current_streak = 1
            else:
                user.current_streak = 1
            
            user.last_activity_date = today
            user.longest_streak = max(user.longest_streak, user.current_streak)
            
            # Check for achievements
            check_and_award_achievements(user_id)
        
        db.session.commit()
        
        return jsonify({
            'correct': is_correct,
            'score': score,
            'message': 'Excellent work! Challenge completed!' if is_correct else 'Not quite right. Try again!',
            'expected_result': expected_result.get('data') if not is_correct else None,
            'your_result': result.get('data'),
            'progress': progress.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@game_bp.route('/challenges/<int:challenge_id>/hint', methods=['POST'])
@jwt_required()
def get_hint(challenge_id):
    """Get a hint for a challenge"""
    try:
        user_id = int(get_jwt_identity())
        
        challenge = GameChallenge.query.get(challenge_id)
        if not challenge:
            return jsonify({'error': 'Challenge not found'}), 404
        
        # Get or create progress
        progress = GameProgress.query.filter_by(
            user_id=user_id,
            challenge_id=challenge_id
        ).first()
        
        if not progress:
            progress = GameProgress(
                user_id=user_id,
                challenge_id=challenge_id,
                hints_used=0
            )
            db.session.add(progress)
        
        hints = json.loads(challenge.hints) if challenge.hints else []
        hint_index = progress.hints_used
        
        if hint_index >= len(hints):
            return jsonify({'error': 'No more hints available'}), 400
        
        progress.hints_used += 1
        db.session.commit()
        
        return jsonify({
            'hint': hints[hint_index],
            'hints_used': progress.hints_used,
            'total_hints': len(hints)
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@game_bp.route('/daily-challenge', methods=['GET'])
@jwt_required()
def get_daily_challenge():
    """Get today's daily challenge"""
    try:
        user_id = int(get_jwt_identity())
        today = date.today()
        
        daily = DailyChallenge.query.filter_by(date=today).first()
        
        if not daily:
            return jsonify({'error': 'No daily challenge available'}), 404
        
        # Check if user has completed it
        progress = GameProgress.query.filter_by(
            user_id=user_id,
            challenge_id=daily.challenge_id
        ).first()
        
        challenge_dict = daily.to_dict()
        challenge_dict['completed'] = progress.completed if progress else False
        
        return jsonify({'daily_challenge': challenge_dict}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@game_bp.route('/leaderboard', methods=['GET'])
def get_leaderboard():
    """Get leaderboard"""
    try:
        period = request.args.get('period', 'all_time')
        limit = request.args.get('limit', 100, type=int)
        
        # Get top users by points
        users = User.query.order_by(User.total_points.desc()).limit(limit).all()
        
        leaderboard = []
        for rank, user in enumerate(users, 1):
            leaderboard.append({
                'rank': rank,
                'username': user.username,
                'total_points': user.total_points,
                'level': user.level,
                'rank_title': user.rank,
                'current_streak': user.current_streak
            })
        
        return jsonify({'leaderboard': leaderboard}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@game_bp.route('/my-stats', methods=['GET'])
@jwt_required()
def get_my_stats():
    """Get user's game statistics"""
    try:
        user_id = int(get_jwt_identity())
        user = User.query.get(user_id)
        
        # Get completed challenges
        completed_challenges = GameProgress.query.filter_by(
            user_id=user_id,
            completed=True
        ).count()
        
        # Get total challenges
        total_challenges = GameChallenge.query.filter_by(is_active=True).count()
        
        # Get achievements
        achievements = UserAchievement.query.filter_by(user_id=user_id).all()
        
        # Get recent progress
        recent_progress = GameProgress.query.filter_by(user_id=user_id)\
            .order_by(GameProgress.created_at.desc())\
            .limit(10).all()
        
        # Calculate rank position
        rank_position = db.session.query(User).filter(
            User.total_points > user.total_points
        ).count() + 1
        
        return jsonify({
            'user': user.to_dict(),
            'completed_challenges': completed_challenges,
            'total_challenges': total_challenges,
            'completion_rate': (completed_challenges / total_challenges * 100) if total_challenges > 0 else 0,
            'achievements': [a.to_dict() for a in achievements],
            'recent_progress': [p.to_dict() for p in recent_progress],
            'rank_position': rank_position
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

def check_and_award_achievements(user_id):
    """Check and award achievements to user"""
    user = User.query.get(user_id)
    
    # Define achievement criteria
    achievement_checks = [
        {'name': 'First Steps', 'criteria': lambda u: u.total_points >= 100},
        {'name': 'Query Master', 'criteria': lambda u: u.total_points >= 1000},
        {'name': 'Database Guru', 'criteria': lambda u: u.total_points >= 5000},
        {'name': 'SQL Legend', 'criteria': lambda u: u.total_points >= 10000},
        {'name': 'Week Warrior', 'criteria': lambda u: u.current_streak >= 7},
        {'name': 'Month Master', 'criteria': lambda u: u.current_streak >= 30},
        {'name': 'Level 10', 'criteria': lambda u: u.level >= 10},
    ]
    
    for check in achievement_checks:
        if check['criteria'](user):
            # Check if achievement exists
            achievement = Achievement.query.filter_by(name=check['name']).first()
            if achievement:
                # Check if user already has it
                existing = UserAchievement.query.filter_by(
                    user_id=user_id,
                    achievement_id=achievement.id
                ).first()
                
                if not existing:
                    user_achievement = UserAchievement(
                        user_id=user_id,
                        achievement_id=achievement.id
                    )
                    db.session.add(user_achievement)
