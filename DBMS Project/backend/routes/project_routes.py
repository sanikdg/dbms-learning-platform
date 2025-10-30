from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, UserProject
import json

project_bp = Blueprint('project', __name__, url_prefix='/api/projects')

@project_bp.route('/', methods=['GET'])
@jwt_required()
def get_projects():
    """Get user's projects"""
    try:
        user_id = int(get_jwt_identity())
        projects = UserProject.query.filter_by(user_id=user_id).order_by(UserProject.updated_at.desc()).all()
        
        return jsonify({
            'projects': [p.to_dict() for p in projects]
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@project_bp.route('/', methods=['POST'])
@jwt_required()
def create_project():
    """Create a new project"""
    try:
        user_id = int(get_jwt_identity())
        data = request.get_json()
        
        if not data.get('title'):
            return jsonify({'error': 'Title is required'}), 400
        
        project = UserProject(
            user_id=user_id,
            title=data['title'],
            description=data.get('description', ''),
            database_schema=json.dumps(data.get('database_schema', {})),
            queries=json.dumps(data.get('queries', [])),
            visualizations=json.dumps(data.get('visualizations', {})),
            is_public=data.get('is_public', False)
        )
        
        db.session.add(project)
        db.session.commit()
        
        return jsonify({
            'message': 'Project created successfully',
            'project': project.to_dict()
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@project_bp.route('/<int:project_id>', methods=['GET'])
@jwt_required()
def get_project(project_id):
    """Get specific project"""
    try:
        user_id = int(get_jwt_identity())
        project = UserProject.query.filter_by(id=project_id, user_id=user_id).first()
        
        if not project:
            return jsonify({'error': 'Project not found'}), 404
        
        return jsonify({'project': project.to_dict()}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@project_bp.route('/<int:project_id>', methods=['PUT'])
@jwt_required()
def update_project(project_id):
    """Update project"""
    try:
        user_id = int(get_jwt_identity())
        project = UserProject.query.filter_by(id=project_id, user_id=user_id).first()
        
        if not project:
            return jsonify({'error': 'Project not found'}), 404
        
        data = request.get_json()
        
        if data.get('title'):
            project.title = data['title']
        if 'description' in data:
            project.description = data['description']
        if 'database_schema' in data:
            project.database_schema = json.dumps(data['database_schema'])
        if 'queries' in data:
            project.queries = json.dumps(data['queries'])
        if 'visualizations' in data:
            project.visualizations = json.dumps(data['visualizations'])
        if 'is_public' in data:
            project.is_public = data['is_public']
        
        db.session.commit()
        
        return jsonify({
            'message': 'Project updated successfully',
            'project': project.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@project_bp.route('/<int:project_id>', methods=['DELETE'])
@jwt_required()
def delete_project(project_id):
    """Delete project"""
    try:
        user_id = int(get_jwt_identity())
        project = UserProject.query.filter_by(id=project_id, user_id=user_id).first()
        
        if not project:
            return jsonify({'error': 'Project not found'}), 404
        
        db.session.delete(project)
        db.session.commit()
        
        return jsonify({'message': 'Project deleted successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500
