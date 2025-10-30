from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, QueryHistory, SampleDatabase
from services.query_executor import QueryExecutor
from services.visualization_service import VisualizationService
from services.sandbox_executor import SandboxExecutor
from datetime import datetime
import sqlite3
import os

query_bp = Blueprint('query', __name__, url_prefix='/api/query')

@query_bp.route('/execute', methods=['POST'])
@jwt_required()
def execute_query():
    """Execute SQL query"""
    try:
        user_id = int(get_jwt_identity())
        data = request.get_json()
        
        # Validate input
        if not data.get('query'):
            return jsonify({'error': 'Query is required'}), 400
        
        if not data.get('database_type'):
            return jsonify({'error': 'Database type is required'}), 400
        
        if not data.get('database_name'):
            return jsonify({'error': 'Database name is required'}), 400
        
        query = data['query']
        db_type = data['database_type']
        db_name = data['database_name']
        
        # Execute query
        executor = QueryExecutor(current_app.config)
        result = executor.execute_query(query, db_type, db_name)
        
        # Save to query history
        history = QueryHistory(
            user_id=user_id,
            query=query,
            database_type=db_type,
            database_name=db_name,
            execution_time=result.get('execution_time', 0),
            rows_affected=result.get('rows_affected', 0),
            success=result.get('success', False),
            error_message=result.get('error', None)
        )
        db.session.add(history)
        db.session.commit()
        
        # If successful SELECT query, analyze for visualizations
        visualization_info = None
        if result.get('success') and result.get('query_type') == 'SELECT' and result.get('data'):
            viz_service = VisualizationService()
            visualization_info = viz_service.analyze_data(
                result['data'],
                result.get('columns', [])
            )
        
        return jsonify({
            'result': result,
            'visualization': visualization_info,
            'history_id': history.id
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@query_bp.route('/sandbox', methods=['POST'])
@jwt_required()
def execute_sandbox_query():
    """Execute SQL query in sandbox mode - allows DDL operations"""
    try:
        user_id = int(get_jwt_identity())
        data = request.get_json()
        
        # Validate input
        if not data.get('query'):
            return jsonify({'error': 'Query is required'}), 400
        
        query = data['query'].strip()
        
        # Create user-specific database directory
        user_db_dir = os.path.join(current_app.config.get('USER_DB_PATH', 'user_databases'), str(user_id))
        os.makedirs(user_db_dir, exist_ok=True)
        
        # Execute query in sandbox
        sandbox = SandboxExecutor(user_db_dir)
        result = sandbox.execute_query(query)
        
        # Save to query history
        history = QueryHistory(
            user_id=user_id,
            query=query,
            database_type='sqlite',
            database_name='sandbox',
            execution_time=result.get('execution_time', 0),
            rows_affected=result.get('rows_affected', 0),
            success=result.get('success', False),
            error_message=result.get('error', None)
        )
        db.session.add(history)
        db.session.commit()
        
        # If successful SELECT query, analyze for visualizations
        visualization_info = None
        if result.get('success') and result.get('query_type') == 'SELECT' and result.get('data'):
            viz_service = VisualizationService()
            visualization_info = viz_service.analyze_data(
                result['data'],
                result.get('columns', [])
            )
        
        return jsonify({
            'result': result,
            'visualization': visualization_info,
            'history_id': history.id
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@query_bp.route('/databases', methods=['GET'])
@jwt_required()
def get_user_databases():
    """Get list of user's sandbox databases"""
    try:
        user_id = int(get_jwt_identity())
        user_db_dir = os.path.join(current_app.config.get('USER_DB_PATH', 'user_databases'), str(user_id))
        
        databases = []
        if os.path.exists(user_db_dir):
            for file in os.listdir(user_db_dir):
                if file.endswith('.db'):
                    db_name = file[:-3]  # Remove .db extension
                    databases.append({
                        'name': db_name,
                        'path': os.path.join(user_db_dir, file),
                        'size': os.path.getsize(os.path.join(user_db_dir, file))
                    })
        
        return jsonify({'databases': databases}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@query_bp.route('/format', methods=['POST'])
def format_query():
    """Format SQL query"""
    try:
        data = request.get_json()
        
        if not data.get('query'):
            return jsonify({'error': 'Query is required'}), 400
        
        executor = QueryExecutor(current_app.config)
        formatted_query = executor.format_query(data['query'])
        
        return jsonify({'formatted_query': formatted_query}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@query_bp.route('/validate', methods=['POST'])
def validate_query():
    """Validate SQL query"""
    try:
        data = request.get_json()
        
        if not data.get('query'):
            return jsonify({'error': 'Query is required'}), 400
        
        executor = QueryExecutor(current_app.config)
        is_valid, message = executor.validate_query(data['query'])
        
        return jsonify({
            'valid': is_valid,
            'message': message
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@query_bp.route('/history', methods=['GET'])
@jwt_required()
def get_query_history():
    """Get user's query history"""
    try:
        user_id = int(get_jwt_identity())
        
        # Pagination
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        
        # Get history
        history_query = QueryHistory.query.filter_by(user_id=user_id)\
            .order_by(QueryHistory.created_at.desc())\
            .paginate(page=page, per_page=per_page, error_out=False)
        
        return jsonify({
            'history': [h.to_dict() for h in history_query.items],
            'total': history_query.total,
            'pages': history_query.pages,
            'current_page': page
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@query_bp.route('/history/<int:history_id>', methods=['DELETE'])
@jwt_required()
def delete_query_history(history_id):
    """Delete a query from history"""
    try:
        user_id = int(get_jwt_identity())
        
        history = QueryHistory.query.filter_by(id=history_id, user_id=user_id).first()
        
        if not history:
            return jsonify({'error': 'Query history not found'}), 404
        
        db.session.delete(history)
        db.session.commit()
        
        return jsonify({'message': 'Query history deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@query_bp.route('/visualize', methods=['POST'])
@jwt_required()
def generate_visualization():
    """Generate visualization data for query results"""
    try:
        data = request.get_json()
        
        if not data.get('data') or not data.get('chart_config'):
            return jsonify({'error': 'Data and chart configuration are required'}), 400
        
        viz_service = VisualizationService()
        chart_data = viz_service.prepare_chart_data(
            data['data'],
            data['chart_config']
        )
        
        return jsonify({'chart_data': chart_data}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
