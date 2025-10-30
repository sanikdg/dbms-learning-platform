"""
Quick test to verify JWT token creation and validation
"""
from app import create_app
from flask_jwt_extended import create_access_token, decode_token
from models import db, User

app = create_app()

with app.app_context():
    # Get a user
    user = User.query.first()
    if not user:
        print("No users found. Please run init_db.py first.")
        exit(1)
    
    print(f"Testing JWT for user: {user.username} (ID: {user.id})")
    print("-" * 60)
    
    # Create token
    token = create_access_token(identity=user.id)
    print(f"Generated token: {token[:50]}...")
    print()
    
    # Decode token
    try:
        decoded = decode_token(token)
        print(f"Token decoded successfully!")
        print(f"Identity (user_id): {decoded['sub']}")
        print(f"Token type: {decoded['type']}")
        print(f"Expires: {decoded['exp']}")
        print()
        print("✓ JWT is working correctly!")
    except Exception as e:
        print(f"✗ Error decoding token: {e}")
