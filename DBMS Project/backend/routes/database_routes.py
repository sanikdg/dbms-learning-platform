from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, SampleDatabase
from services.query_executor import QueryExecutor
import os

database_bp = Blueprint('database', __name__, url_prefix='/api/databases')

@database_bp.route('/', methods=['GET'])
def get_databases():
    """Get all available sample databases"""
    try:
        databases = SampleDatabase.query.all()
        return jsonify({
            'databases': [db_obj.to_dict() for db_obj in databases]
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@database_bp.route('/<int:db_id>', methods=['GET'])
def get_database(db_id):
    """Get specific database details"""
    try:
        database = SampleDatabase.query.get(db_id)
        if not database:
            return jsonify({'error': 'Database not found'}), 404
        
        return jsonify({'database': database.to_dict()}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@database_bp.route('/<int:db_id>/schema', methods=['GET'])
def get_database_schema(db_id):
    """Get database schema information"""
    try:
        database = SampleDatabase.query.get(db_id)
        if not database:
            return jsonify({'error': 'Database not found'}), 404
        
        executor = QueryExecutor(current_app.config)
        schema_info = executor.get_schema_info(database.database_type, database.name)
        
        return jsonify(schema_info), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@database_bp.route('/user/<int:user_id>', methods=['GET'])
@jwt_required()
def get_user_databases(user_id):
    """Get list of user's sandbox databases"""
    try:
        current_user_id = int(get_jwt_identity())
        
        # Ensure user can only access their own databases
        if current_user_id != user_id:
            return jsonify({'error': 'Unauthorized access'}), 403
        
        user_db_dir = os.path.join(current_app.config.get('USER_DB_PATH', 'user_databases'), str(user_id))
        
        databases = []
        if os.path.exists(user_db_dir):
            for file in os.listdir(user_db_dir):
                if file.endswith('.db'):
                    db_name = file[:-3]  # Remove .db extension
                    file_path = os.path.join(user_db_dir, file)
                    databases.append({
                        'name': db_name,
                        'path': file_path,
                        'size': os.path.getsize(file_path)
                    })
        
        return jsonify({'databases': databases}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@database_bp.route('/user', methods=['POST'])
@jwt_required()
def create_user_database():
    """Create a new user database"""
    try:
        user_id = int(get_jwt_identity())
        data = request.get_json()
        
        if not data.get('name'):
            return jsonify({'error': 'Database name is required'}), 400
        
        db_name = data['name']
        user_db_dir = os.path.join(current_app.config.get('USER_DB_PATH', 'user_databases'), str(user_id))
        os.makedirs(user_db_dir, exist_ok=True)
        
        db_path = os.path.join(user_db_dir, f'{db_name}.db')
        
        # Check if database already exists
        if os.path.exists(db_path):
            return jsonify({'error': f'Database "{db_name}" already exists'}), 400
        
        # Create the database file
        import sqlite3
        with sqlite3.connect(db_path) as conn:
            conn.execute('SELECT 1')  # Simple query to create the file
        
        return jsonify({
            'message': f'Database "{db_name}" created successfully',
            'database': {
                'name': db_name,
                'path': db_path
            }
        }), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
