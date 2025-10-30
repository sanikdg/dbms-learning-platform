import sqlite3
import time
import sqlparse
from typing import Dict, List, Any, Tuple
import pymysql
import psycopg2
from contextlib import contextmanager

class QueryExecutor:
    """Service for executing SQL queries safely across different database types"""
    
    def __init__(self, config):
        self.config = config
        self.max_execution_time = config.get('MAX_QUERY_EXECUTION_TIME', 30)
        self.max_result_rows = config.get('MAX_RESULT_ROWS', 1000)
    
    @contextmanager
    def get_connection(self, db_type: str, db_name: str = None):
        """Get database connection based on type"""
        conn = None
        try:
            if db_type == 'sqlite':
                db_path = f'sample_databases/{db_name}.db'
                conn = sqlite3.connect(db_path, timeout=self.max_execution_time)
                conn.row_factory = sqlite3.Row
            elif db_type == 'mysql':
                mysql_config = self.config.get('MYSQL_CONFIG', {})
                conn = pymysql.connect(
                    host=mysql_config.get('host', 'localhost'),
                    port=mysql_config.get('port', 3306),
                    user=mysql_config.get('user', 'root'),
                    password=mysql_config.get('password', ''),
                    database=db_name or mysql_config.get('database', 'dbms_learning'),
                    cursorclass=pymysql.cursors.DictCursor
                )
            elif db_type == 'postgresql':
                postgres_config = self.config.get('POSTGRES_CONFIG', {})
                conn = psycopg2.connect(
                    host=postgres_config.get('host', 'localhost'),
                    port=postgres_config.get('port', 5432),
                    user=postgres_config.get('user', 'postgres'),
                    password=postgres_config.get('password', ''),
                    database=db_name or postgres_config.get('database', 'dbms_learning')
                )
            else:
                raise ValueError(f"Unsupported database type: {db_type}")
            
            yield conn
        finally:
            if conn:
                conn.close()
    
    def validate_query(self, query: str) -> Tuple[bool, str]:
        """Validate SQL query for security and syntax"""
        if not query or not query.strip():
            return False, "Query cannot be empty"
        
        # Parse the query
        try:
            parsed = sqlparse.parse(query)
            if not parsed:
                return False, "Invalid SQL syntax"
        except Exception as e:
            return False, f"Syntax error: {str(e)}"
        
        # Check for dangerous operations
        dangerous_keywords = ['DROP DATABASE', 'DROP SCHEMA', 'TRUNCATE', 'SHUTDOWN', 'GRANT', 'REVOKE']
        query_upper = query.upper()
        for keyword in dangerous_keywords:
            if keyword in query_upper:
                return False, f"Operation '{keyword}' is not allowed for security reasons"
        
        return True, "Valid query"
    
    def execute_query(self, query: str, db_type: str, db_name: str) -> Dict[str, Any]:
        """Execute SQL query and return results"""
        # Validate query first
        is_valid, message = self.validate_query(query)
        if not is_valid:
            return {
                'success': False,
                'error': message,
                'execution_time': 0,
                'rows_affected': 0
            }
        
        start_time = time.time()
        
        try:
            with self.get_connection(db_type, db_name) as conn:
                cursor = conn.cursor()
                
                # Execute the query
                cursor.execute(query)
                
                # Determine if it's a SELECT query
                parsed = sqlparse.parse(query)[0]
                query_type = parsed.get_type()
                
                if query_type == 'SELECT':
                    # Fetch results for SELECT queries
                    if db_type == 'sqlite':
                        columns = [description[0] for description in cursor.description]
                        rows = cursor.fetchmany(self.max_result_rows)
                        data = [dict(zip(columns, row)) for row in rows]
                    else:
                        data = cursor.fetchmany(self.max_result_rows)
                        if db_type == 'postgresql':
                            columns = [desc[0] for desc in cursor.description]
                            data = [dict(zip(columns, row)) for row in data]
                    
                    rows_affected = len(data)
                else:
                    # For INSERT, UPDATE, DELETE, etc.
                    conn.commit()
                    data = []
                    rows_affected = cursor.rowcount
                
                execution_time = time.time() - start_time
                
                return {
                    'success': True,
                    'data': data,
                    'columns': [desc[0] for desc in cursor.description] if cursor.description else [],
                    'rows_affected': rows_affected,
                    'execution_time': round(execution_time, 4),
                    'query_type': query_type
                }
                
        except sqlite3.Error as e:
            return {
                'success': False,
                'error': f"SQLite Error: {str(e)}",
                'execution_time': round(time.time() - start_time, 4),
                'rows_affected': 0
            }
        except pymysql.Error as e:
            return {
                'success': False,
                'error': f"MySQL Error: {str(e)}",
                'execution_time': round(time.time() - start_time, 4),
                'rows_affected': 0
            }
        except psycopg2.Error as e:
            return {
                'success': False,
                'error': f"PostgreSQL Error: {str(e)}",
                'execution_time': round(time.time() - start_time, 4),
                'rows_affected': 0
            }
        except Exception as e:
            return {
                'success': False,
                'error': f"Unexpected error: {str(e)}",
                'execution_time': round(time.time() - start_time, 4),
                'rows_affected': 0
            }
    
    def get_schema_info(self, db_type: str, db_name: str) -> Dict[str, Any]:
        """Get database schema information"""
        try:
            with self.get_connection(db_type, db_name) as conn:
                cursor = conn.cursor()
                
                if db_type == 'sqlite':
                    # Get all tables
                    cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")
                    tables = [row[0] for row in cursor.fetchall()]
                    
                    schema = {}
                    for table in tables:
                        cursor.execute(f"PRAGMA table_info({table})")
                        columns = []
                        for row in cursor.fetchall():
                            columns.append({
                                'name': row[1],
                                'type': row[2],
                                'nullable': not row[3],
                                'primary_key': bool(row[5])
                            })
                        schema[table] = columns
                    
                    return {'success': True, 'schema': schema}
                
                elif db_type == 'mysql':
                    cursor.execute("SHOW TABLES")
                    tables = [list(row.values())[0] for row in cursor.fetchall()]
                    
                    schema = {}
                    for table in tables:
                        cursor.execute(f"DESCRIBE {table}")
                        columns = []
                        for row in cursor.fetchall():
                            columns.append({
                                'name': row['Field'],
                                'type': row['Type'],
                                'nullable': row['Null'] == 'YES',
                                'primary_key': row['Key'] == 'PRI'
                            })
                        schema[table] = columns
                    
                    return {'success': True, 'schema': schema}
                
                elif db_type == 'postgresql':
                    cursor.execute("""
                        SELECT table_name 
                        FROM information_schema.tables 
                        WHERE table_schema = 'public'
                    """)
                    tables = [row[0] for row in cursor.fetchall()]
                    
                    schema = {}
                    for table in tables:
                        cursor.execute(f"""
                            SELECT column_name, data_type, is_nullable
                            FROM information_schema.columns
                            WHERE table_name = '{table}'
                        """)
                        columns = []
                        for row in cursor.fetchall():
                            columns.append({
                                'name': row[0],
                                'type': row[1],
                                'nullable': row[2] == 'YES',
                                'primary_key': False  # Would need additional query
                            })
                        schema[table] = columns
                    
                    return {'success': True, 'schema': schema}
                
        except Exception as e:
            return {'success': False, 'error': str(e)}
    
    def format_query(self, query: str) -> str:
        """Format SQL query for better readability"""
        return sqlparse.format(query, reindent=True, keyword_case='upper')
