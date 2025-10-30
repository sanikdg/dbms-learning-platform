from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from config import config
from models import db, bcrypt
from routes.project_routes import project_bp
from routes.game_routes import game_bp  # ADD THIS LINE

import os

def create_app(config_name='development'):
    """Application factory"""
    app = Flask(__name__)
    
    # Load configuration
    app.config.from_object(config[config_name])
    
    # Initialize extensions
    db.init_app(app)
    bcrypt.init_app(app)
    jwt = JWTManager(app)
    
    # Configure CORS with all necessary settings
    CORS(app, 
         origins=app.config['CORS_ORIGINS'],
         supports_credentials=True,
         allow_headers=['Content-Type', 'Authorization'],
         methods=['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'])
    
    # Debug middleware to log requests
    @app.before_request
    def log_request_info():
        if request.path.startswith('/api/'):
            auth_header = request.headers.get('Authorization', 'No Authorization header')
            print(f"Request: {request.method} {request.path}")
            print(f"Authorization: {auth_header[:50] if len(auth_header) > 50 else auth_header}...")
    
    # Register blueprints
    from routes.auth_routes import auth_bp
    from routes.query_routes import query_bp
    from routes.learning_routes import learning_bp
    from routes.database_routes import database_bp
    from routes.project_routes import project_bp
    from routes.game_routes import game_bp
    from routes.schema_builder_routes import schema_bp
    from routes.teacher_routes import teacher_bp
    from routes.student_routes import student_bp
    from routes.admin_routes import admin_bp
    from routes.analytics_routes import analytics_bp
    from routes.student_learning_routes import student_learning_bp

    app.register_blueprint(game_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(query_bp)
    app.register_blueprint(learning_bp)
    app.register_blueprint(database_bp)
    app.register_blueprint(project_bp)
    app.register_blueprint(schema_bp)
    app.register_blueprint(teacher_bp)
    app.register_blueprint(student_bp)
    app.register_blueprint(admin_bp)
    app.register_blueprint(analytics_bp)
    app.register_blueprint(student_learning_bp)
    
    # Error handlers
    @app.errorhandler(404)
    def not_found(error):
        return jsonify({
            'error': 'Resource not found',
            'path': request.path,
            'method': request.method
        }), 404
    
    @app.errorhandler(500)
    def internal_error(error):
        return jsonify({'error': 'Internal server error'}), 500
    
    @jwt.expired_token_loader
    def expired_token_callback(jwt_header, jwt_payload):
        return jsonify({'error': 'Token has expired'}), 401
    
    @jwt.invalid_token_loader
    def invalid_token_callback(error):
        print(f"Invalid token error: {error}")
        return jsonify({'error': 'Invalid token', 'details': str(error)}), 401
    
    @jwt.unauthorized_loader
    def missing_token_callback(error):
        print(f"Missing token error: {error}")
        return jsonify({'error': 'Authorization token is missing', 'details': str(error)}), 401
    
    # Health check endpoint
    @app.route('/api/health', methods=['GET'])
    def health_check():
        return jsonify({
            'status': 'healthy',
            'message': 'DBMS Learning Platform API is running'
        }), 200
    
    # Root endpoint
    @app.route('/', methods=['GET'])
    def index():
        return jsonify({
            'message': 'Welcome to DBMS Interactive Learning Platform API',
            'version': '1.0.0',
            'endpoints': {
                'auth': '/api/auth',
                'query': '/api/query',
                'learning': '/api/learning',
                'databases': '/api/databases',
                'projects': '/api/projects'
            }
        }), 200
    
    return app

if __name__ == '__main__':
    app = create_app()
    
    # Create database tables
    with app.app_context():
        db.create_all()
        print("Database tables created successfully!")
    
    # Run the application
    print("Starting DBMS Learning Platform API...")
    print("API running on http://localhost:5000")
    app.run(debug=True, host='0.0.0.0', port=5000)
