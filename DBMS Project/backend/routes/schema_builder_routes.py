from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, CustomDatabase, CustomTable, CustomColumn
from datetime import datetime
import sqlite3
import os

schema_bp = Blueprint('schema', __name__, url_prefix='/api/schema')

@schema_bp.route('/databases', methods=['GET'])
@jwt_required()
def get_custom_databases():
    """Get all custom databases for user"""
    try:
        user_id = int(get_jwt_identity())
        databases = CustomDatabase.query.filter_by(user_id=user_id).all()
        
        return jsonify({
            'databases': [db_obj.to_dict() for db_obj in databases]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@schema_bp.route('/databases', methods=['POST'])
@jwt_required()
def create_custom_database():
    """Create a new custom database"""
    try:
        user_id = int(get_jwt_identity())
        data = request.get_json()
        
        if not data.get('name'):
            return jsonify({'error': 'Database name is required'}), 400
        
        # Create database record
        custom_db = CustomDatabase(
            user_id=user_id,
            name=data['name'],
            description=data.get('description', '')
        )
        
        db.session.add(custom_db)
        db.session.commit()
        
        # Create actual SQLite database file
        db_path = f'custom_databases/user_{user_id}_db_{custom_db.id}.db'
        os.makedirs('custom_databases', exist_ok=True)
        
        conn = sqlite3.connect(db_path)
        conn.close()
        
        return jsonify({
            'message': 'Database created successfully',
            'database': custom_db.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@schema_bp.route('/databases/<int:db_id>', methods=['GET'])
@jwt_required()
def get_custom_database(db_id):
    """Get specific custom database"""
    try:
        user_id = int(get_jwt_identity())
        custom_db = CustomDatabase.query.filter_by(id=db_id, user_id=user_id).first()
        
        if not custom_db:
            return jsonify({'error': 'Database not found'}), 404
        
        return jsonify({'database': custom_db.to_dict()}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@schema_bp.route('/databases/<int:db_id>', methods=['DELETE'])
@jwt_required()
def delete_custom_database(db_id):
    """Delete custom database"""
    try:
        user_id = int(get_jwt_identity())
        custom_db = CustomDatabase.query.filter_by(id=db_id, user_id=user_id).first()
        
        if not custom_db:
            return jsonify({'error': 'Database not found'}), 404
        
        # Delete physical database file
        db_path = f'custom_databases/user_{user_id}_db_{db_id}.db'
        if os.path.exists(db_path):
            os.remove(db_path)
        
        db.session.delete(custom_db)
        db.session.commit()
        
        return jsonify({'message': 'Database deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@schema_bp.route('/databases/<int:db_id>/tables', methods=['POST'])
@jwt_required()
def create_table(db_id):
    """Create a new table in custom database"""
    try:
        user_id = int(get_jwt_identity())
        data = request.get_json()
        
        custom_db = CustomDatabase.query.filter_by(id=db_id, user_id=user_id).first()
        if not custom_db:
            return jsonify({'error': 'Database not found'}), 404
        
        if not data.get('name'):
            return jsonify({'error': 'Table name is required'}), 400
        
        # Create table record
        table = CustomTable(
            database_id=db_id,
            name=data['name'],
            x_position=data.get('x_position', 0),
            y_position=data.get('y_position', 0)
        )
        
        db.session.add(table)
        db.session.flush()  # Get table ID
        
        # Add columns
        columns_data = data.get('columns', [])
        for col_data in columns_data:
            column = CustomColumn(
                table_id=table.id,
                name=col_data['name'],
                data_type=col_data['data_type'],
                is_primary_key=col_data.get('is_primary_key', False),
                is_foreign_key=col_data.get('is_foreign_key', False),
                foreign_table_id=col_data.get('foreign_table_id'),
                foreign_column_id=col_data.get('foreign_column_id'),
                is_nullable=col_data.get('is_nullable', True),
                is_unique=col_data.get('is_unique', False),
                default_value=col_data.get('default_value')
            )
            db.session.add(column)
        
        db.session.commit()
        
        # Create actual table in SQLite
        create_physical_table(user_id, db_id, table)
        
        return jsonify({
            'message': 'Table created successfully',
            'table': table.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@schema_bp.route('/tables/<int:table_id>', methods=['PUT'])
@jwt_required()
def update_table(table_id):
    """Update table (position, add columns, etc.)"""
    try:
        user_id = int(get_jwt_identity())
        data = request.get_json()
        
        table = CustomTable.query.get(table_id)
        if not table:
            return jsonify({'error': 'Table not found'}), 404
        
        # Verify ownership
        custom_db = CustomDatabase.query.filter_by(
            id=table.database_id, 
            user_id=user_id
        ).first()
        if not custom_db:
            return jsonify({'error': 'Unauthorized'}), 403
        
        # Update position
        if 'x_position' in data:
            table.x_position = data['x_position']
        if 'y_position' in data:
            table.y_position = data['y_position']
        
        # Add new columns
        if 'new_columns' in data:
            for col_data in data['new_columns']:
                column = CustomColumn(
                    table_id=table.id,
                    name=col_data['name'],
                    data_type=col_data['data_type'],
                    is_primary_key=col_data.get('is_primary_key', False),
                    is_foreign_key=col_data.get('is_foreign_key', False),
                    foreign_table_id=col_data.get('foreign_table_id'),
                    is_nullable=col_data.get('is_nullable', True),
                    is_unique=col_data.get('is_unique', False)
                )
                db.session.add(column)
        
        db.session.commit()
        
        return jsonify({
            'message': 'Table updated successfully',
            'table': table.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@schema_bp.route('/tables/<int:table_id>', methods=['DELETE'])
@jwt_required()
def delete_table(table_id):
    """Delete table"""
    try:
        user_id = int(get_jwt_identity())
        
        table = CustomTable.query.get(table_id)
        if not table:
            return jsonify({'error': 'Table not found'}), 404
        
        # Verify ownership
        custom_db = CustomDatabase.query.filter_by(
            id=table.database_id,
            user_id=user_id
        ).first()
        if not custom_db:
            return jsonify({'error': 'Unauthorized'}), 403
        
        # Drop physical table
        db_path = f'custom_databases/user_{user_id}_db_{table.database_id}.db'
        if os.path.exists(db_path):
            conn = sqlite3.connect(db_path)
            cursor = conn.cursor()
            cursor.execute(f'DROP TABLE IF EXISTS {table.name}')
            conn.commit()
            conn.close()
        
        db.session.delete(table)
        db.session.commit()
        
        return jsonify({'message': 'Table deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@schema_bp.route('/databases/<int:db_id>/execute', methods=['POST'])
@jwt_required()
def execute_custom_query(db_id):
    """Execute query on custom database"""
    try:
        user_id = int(get_jwt_identity())
        data = request.get_json()
        
        custom_db = CustomDatabase.query.filter_by(id=db_id, user_id=user_id).first()
        if not custom_db:
            return jsonify({'error': 'Database not found'}), 404
        
        query = data.get('query', '').strip()
        if not query:
            return jsonify({'error': 'Query is required'}), 400
        
        db_path = f'custom_databases/user_{user_id}_db_{db_id}.db'
        
        conn = sqlite3.connect(db_path)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        
        start_time = datetime.now()
        cursor.execute(query)
        
        if query.upper().startswith('SELECT'):
            results = cursor.fetchall()
            columns = [desc[0] for desc in cursor.description] if cursor.description else []
            data_rows = [dict(row) for row in results]
        else:
            conn.commit()
            data_rows = []
            columns = []
        
        end_time = datetime.now()
        execution_time = (end_time - start_time).total_seconds()
        
        conn.close()
        
        return jsonify({
            'success': True,
            'columns': columns,
            'data': data_rows,
            'row_count': len(data_rows),
            'execution_time': execution_time
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 400

@schema_bp.route('/databases/<int:db_id>/er-diagram', methods=['GET'])
@jwt_required()
def get_er_diagram(db_id):
    """Generate ER diagram data"""
    try:
        user_id = int(get_jwt_identity())
        
        custom_db = CustomDatabase.query.filter_by(id=db_id, user_id=user_id).first()
        if not custom_db:
            return jsonify({'error': 'Database not found'}), 404
        
        # Generate ER diagram data
        tables = []
        relationships = []
        
        for table in custom_db.tables:
            table_data = {
                'id': table.id,
                'name': table.name,
                'x': table.x_position,
                'y': table.y_position,
                'columns': []
            }
            
            for column in table.columns:
                col_data = {
                    'name': column.name,
                    'type': column.data_type,
                    'isPrimaryKey': column.is_primary_key,
                    'isForeignKey': column.is_foreign_key,
                    'isNullable': column.is_nullable,
                    'isUnique': column.is_unique
                }
                table_data['columns'].append(col_data)
                
                # Add relationship if foreign key
                if column.is_foreign_key and column.foreign_table_id:
                    relationships.append({
                        'from_table': table.id,
                        'to_table': column.foreign_table_id,
                        'from_column': column.name,
                        'type': 'one-to-many'
                    })
            
            tables.append(table_data)
        
        return jsonify({
            'tables': tables,
            'relationships': relationships
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

def create_physical_table(user_id, db_id, table):
    """Create actual table in SQLite database"""
    db_path = f'custom_databases/user_{user_id}_db_{db_id}.db'
    
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # Build CREATE TABLE statement
    columns_sql = []
    for column in table.columns:
        col_def = f'{column.name} {column.data_type}'
        
        if column.is_primary_key:
            col_def += ' PRIMARY KEY'
        if not column.is_nullable:
            col_def += ' NOT NULL'
        if column.is_unique:
            col_def += ' UNIQUE'
        if column.default_value:
            col_def += f" DEFAULT '{column.default_value}'"
        
        columns_sql.append(col_def)
    
    # Add foreign keys
    for column in table.columns:
        if column.is_foreign_key and column.foreign_table_id:
            foreign_table = CustomTable.query.get(column.foreign_table_id)
            if foreign_table:
                fk_sql = f'FOREIGN KEY ({column.name}) REFERENCES {foreign_table.name}(id)'
                columns_sql.append(fk_sql)
    
    create_sql = f"CREATE TABLE IF NOT EXISTS {table.name} ({', '.join(columns_sql)})"
    
    cursor.execute(create_sql)
    conn.commit()
    conn.close()
