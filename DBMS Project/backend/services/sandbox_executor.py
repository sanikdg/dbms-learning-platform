import sqlite3
import os
import time
import re
from typing import Dict, Any, List, Tuple

class SandboxExecutor:
    """
    Sandbox SQL executor that allows users to create their own databases and execute any SQL
    """
    
    def __init__(self, user_db_dir: str):
        self.user_db_dir = user_db_dir
        self.current_db = None
        self.current_db_path = None
        
    def execute_query(self, query: str) -> Dict[str, Any]:
        """Execute SQL query in sandbox environment"""
        try:
            start_time = time.time()
            
            # Clean and parse query
            query = query.strip()
            if not query:
                return {
                    'success': False,
                    'error': 'Empty query provided',
                    'execution_time': 0
                }
            
            # Handle multiple statements
            statements = self._split_statements(query)
            results = []
            
            for statement in statements:
                if not statement.strip():
                    continue
                    
                result = self._execute_single_statement(statement.strip())
                results.append(result)
                
                # If any statement fails, return the error
                if not result.get('success', False):
                    return result
            
            # Return the last result (most relevant for display)
            final_result = results[-1] if results else {
                'success': False,
                'error': 'No valid statements found',
                'execution_time': 0
            }
            
            final_result['execution_time'] = round((time.time() - start_time) * 1000, 2)
            return final_result
            
        except Exception as e:
            return {
                'success': False,
                'error': f'Execution error: {str(e)}',
                'execution_time': round((time.time() - start_time) * 1000, 2) if 'start_time' in locals() else 0
            }
    
    def _execute_single_statement(self, statement: str) -> Dict[str, Any]:
        """Execute a single SQL statement"""
        try:
            # Determine query type
            query_type = self._get_query_type(statement)
            
            # Handle database creation/switching
            if query_type == 'CREATE_DATABASE':
                return self._handle_create_database(statement)
            elif query_type == 'USE':
                return self._handle_use_database(statement)
            
            # For other queries, ensure we have a database connection
            if not self.current_db_path:
                # Use default database if none specified
                self.current_db_path = os.path.join(self.user_db_dir, 'default.db')
            
            # Execute the statement
            with sqlite3.connect(self.current_db_path) as conn:
                conn.row_factory = sqlite3.Row
                cursor = conn.cursor()
                
                cursor.execute(statement)
                
                if query_type == 'SELECT':
                    rows = cursor.fetchall()
                    columns = [description[0] for description in cursor.description] if cursor.description else []
                    data = [dict(row) for row in rows]
                    
                    return {
                        'success': True,
                        'query_type': 'SELECT',
                        'data': data,
                        'columns': columns,
                        'rows_affected': len(data),
                        'message': f'Query executed successfully. {len(data)} rows returned.'
                    }
                else:
                    conn.commit()
                    rows_affected = cursor.rowcount
                    
                    # Get additional information for specific query types
                    additional_info = {}
                    if query_type == 'CREATE_TABLE':
                        additional_info = self._extract_table_info(statement)
                    elif query_type == 'INSERT':
                        additional_info = self._extract_insert_info(statement)
                    
                    return {
                        'success': True,
                        'query_type': query_type,
                        'rows_affected': rows_affected,
                        'message': f'{query_type} executed successfully. {rows_affected} rows affected.',
                        **additional_info
                    }
                    
        except sqlite3.Error as e:
            return {
                'success': False,
                'error': f'SQLite error: {str(e)}',
                'query_type': query_type
            }
        except Exception as e:
            return {
                'success': False,
                'error': f'Execution error: {str(e)}',
                'query_type': query_type
            }
    
    def _handle_create_database(self, statement: str) -> Dict[str, Any]:
        """Handle CREATE DATABASE statement"""
        try:
            # Extract database name
            match = re.search(r'CREATE\s+DATABASE\s+(\w+)', statement, re.IGNORECASE)
            if not match:
                return {
                    'success': False,
                    'error': 'Invalid CREATE DATABASE syntax. Use: CREATE DATABASE database_name;'
                }
            
            db_name = match.group(1)
            db_path = os.path.join(self.user_db_dir, f'{db_name}.db')
            
            # Check if database already exists
            if os.path.exists(db_path):
                return {
                    'success': False,
                    'error': f'Database "{db_name}" already exists'
                }
            
            # Create the database file
            with sqlite3.connect(db_path) as conn:
                conn.execute('SELECT 1')  # Simple query to create the file
            
            return {
                'success': True,
                'query_type': 'CREATE_DATABASE',
                'message': f'Database "{db_name}" created successfully.',
                'database_created': db_name
            }
            
        except Exception as e:
            return {
                'success': False,
                'error': f'Error creating database: {str(e)}'
            }
    
    def _handle_use_database(self, statement: str) -> Dict[str, Any]:
        """Handle USE database statement"""
        try:
            # Extract database name
            match = re.search(r'USE\s+(\w+)', statement, re.IGNORECASE)
            if not match:
                return {
                    'success': False,
                    'error': 'Invalid USE syntax. Use: USE database_name;'
                }
            
            db_name = match.group(1)
            db_path = os.path.join(self.user_db_dir, f'{db_name}.db')
            
            # Check if database exists
            if not os.path.exists(db_path):
                return {
                    'success': False,
                    'error': f'Database "{db_name}" does not exist. Create it first with CREATE DATABASE {db_name};'
                }
            
            # Switch to the database
            self.current_db_path = db_path
            
            return {
                'success': True,
                'query_type': 'USE',
                'message': f'Switched to database "{db_name}".',
                'current_database': db_name
            }
            
        except Exception as e:
            return {
                'success': False,
                'error': f'Error switching database: {str(e)}'
            }
    
    def _get_query_type(self, query: str) -> str:
        """Determine the type of SQL query"""
        query_upper = query.upper().strip()
        
        if query_upper.startswith('SELECT'):
            return 'SELECT'
        elif query_upper.startswith('INSERT'):
            return 'INSERT'
        elif query_upper.startswith('UPDATE'):
            return 'UPDATE'
        elif query_upper.startswith('DELETE'):
            return 'DELETE'
        elif query_upper.startswith('CREATE TABLE'):
            return 'CREATE_TABLE'
        elif query_upper.startswith('CREATE DATABASE'):
            return 'CREATE_DATABASE'
        elif query_upper.startswith('DROP TABLE'):
            return 'DROP_TABLE'
        elif query_upper.startswith('DROP DATABASE'):
            return 'DROP_DATABASE'
        elif query_upper.startswith('ALTER TABLE'):
            return 'ALTER_TABLE'
        elif query_upper.startswith('USE'):
            return 'USE'
        elif query_upper.startswith('SHOW TABLES'):
            return 'SHOW_TABLES'
        elif query_upper.startswith('DESCRIBE') or query_upper.startswith('DESC'):
            return 'DESCRIBE'
        else:
            return 'OTHER'
    
    def _split_statements(self, query: str) -> List[str]:
        """Split multiple SQL statements"""
        # Simple statement splitting by semicolon
        # Note: This is basic and doesn't handle strings with semicolons
        statements = []
        current_statement = ""
        in_string = False
        string_char = None
        
        for char in query:
            if char in ('"', "'") and not in_string:
                in_string = True
                string_char = char
            elif char == string_char and in_string:
                in_string = False
                string_char = None
            elif char == ';' and not in_string:
                if current_statement.strip():
                    statements.append(current_statement.strip())
                current_statement = ""
                continue
            
            current_statement += char
        
        # Add the last statement if it doesn't end with semicolon
        if current_statement.strip():
            statements.append(current_statement.strip())
        
        return statements
    
    def get_database_schema(self, db_name: str) -> Dict[str, Any]:
        """Get schema information for a database"""
        try:
            db_path = os.path.join(self.user_db_dir, f'{db_name}.db')
            
            if not os.path.exists(db_path):
                return {
                    'success': False,
                    'error': f'Database "{db_name}" does not exist'
                }
            
            schema = {}
            
            with sqlite3.connect(db_path) as conn:
                cursor = conn.cursor()
                
                # Get all tables
                cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")
                tables = cursor.fetchall()
                
                for (table_name,) in tables:
                    # Get column information
                    cursor.execute(f"PRAGMA table_info({table_name})")
                    columns = cursor.fetchall()
                    
                    schema[table_name] = [
                        {
                            'name': col[1],
                            'type': col[2],
                            'not_null': bool(col[3]),
                            'default': col[4],
                            'primary_key': bool(col[5])
                        }
                        for col in columns
                    ]
            
            return {
                'success': True,
                'schema': schema,
                'database': db_name
            }
            
        except Exception as e:
            return {
                'success': False,
                'error': f'Error getting schema: {str(e)}'
            }
    
    def list_databases(self) -> List[str]:
        """List all databases in user directory"""
        try:
            if not os.path.exists(self.user_db_dir):
                return []
            
            databases = []
            for file in os.listdir(self.user_db_dir):
                if file.endswith('.db'):
                    databases.append(file[:-3])  # Remove .db extension
            
            return databases
            
        except Exception:
            return []
    
    def _extract_table_info(self, statement: str) -> Dict[str, Any]:
        """Extract table information from CREATE TABLE statement"""
        try:
            # Simple regex to extract table name
            table_match = re.search(r'CREATE\s+TABLE\s+(\w+)', statement, re.IGNORECASE)
            table_name = table_match.group(1) if table_match else 'unknown_table'
            
            # Extract column definitions (simplified)
            columns_match = re.search(r'\((.*)\)', statement, re.DOTALL)
            columns = []
            
            if columns_match:
                columns_text = columns_match.group(1)
                # Split by comma and parse each column
                for col_def in columns_text.split(','):
                    col_def = col_def.strip()
                    if col_def:
                        parts = col_def.split()
                        if len(parts) >= 2:
                            col_name = parts[0].strip()
                            col_type = parts[1].strip()
                            is_pk = 'PRIMARY KEY' in col_def.upper()
                            is_not_null = 'NOT NULL' in col_def.upper()
                            
                            columns.append({
                                'name': col_name,
                                'type': col_type,
                                'primary_key': is_pk,
                                'not_null': is_not_null
                            })
            
            return {
                'table_name': table_name,
                'columns': columns
            }
            
        except Exception as e:
            return {'table_name': 'unknown_table', 'columns': []}
    
    def _extract_insert_info(self, statement: str) -> Dict[str, Any]:
        """Extract information from INSERT statement"""
        try:
            # Extract table name
            table_match = re.search(r'INSERT\s+INTO\s+(\w+)', statement, re.IGNORECASE)
            table_name = table_match.group(1) if table_match else 'unknown_table'
            
            return {
                'table_name': table_name
            }
            
        except Exception:
            return {'table_name': 'unknown_table'}
