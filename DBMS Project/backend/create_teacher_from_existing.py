"""
Convert an existing user to teacher role
"""

from app import create_app
from models import db, User, TeacherProfile

def convert_to_teacher(username):
    """Convert an existing user to teacher"""
    app = create_app()
    
    with app.app_context():
        # Find user
        user = User.query.filter_by(username=username).first()
        
        if not user:
            print(f"❌ User '{username}' not found!")
            return
        
        if user.role == 'teacher':
            print(f"ℹ️  User '{username}' is already a teacher!")
            return
        
        # Change role to teacher
        old_role = user.role
        user.role = 'teacher'
        user.is_active = True
        db.session.commit()
        
        print(f"✅ Changed {username} from {old_role} to teacher")
        
        # Create teacher profile if doesn't exist
        profile = TeacherProfile.query.filter_by(user_id=user.id).first()
        if not profile:
            profile = TeacherProfile(
                user_id=user.id,
                department='Computer Science',
                specialization='Database Management',
                max_students=30,
                bio='Experienced instructor',
                is_accepting_students=True
            )
            db.session.add(profile)
            db.session.commit()
            print("✅ Created teacher profile")
        else:
            print("ℹ️  Teacher profile already exists")
        
        print("\n" + "="*50)
        print("TEACHER ACCOUNT READY!")
        print("="*50)
        print(f"Username: {user.username}")
        print(f"Email: {user.email}")
        print(f"Role: {user.role}")
        print(f"ID: {user.id}")
        print("="*50)
        print("\n✅ You can now login as this teacher!")

if __name__ == '__main__':
    import sys
    
    if len(sys.argv) < 2:
        print("Usage: python create_teacher_from_existing.py <username>")
        print("\nExample:")
        print("  python create_teacher_from_existing.py john")
        sys.exit(1)
    
    username = sys.argv[1]
    convert_to_teacher(username)
