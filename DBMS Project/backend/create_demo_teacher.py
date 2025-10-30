"""
Create a demo teacher account
"""

from app import create_app
from models import db, User, TeacherProfile

def create_demo_teacher():
    """Create a demo teacher account with profile"""
    app = create_app()
    
    with app.app_context():
        # Check if teacher already exists
        existing_teacher = User.query.filter_by(username='teacher1').first()
        
        if existing_teacher:
            print("⚠️  Teacher 'teacher1' already exists!")
            print(f"   Username: {existing_teacher.username}")
            print(f"   Email: {existing_teacher.email}")
            print(f"   Role: {existing_teacher.role}")
            
            # Update to teacher role if not already
            if existing_teacher.role != 'teacher':
                existing_teacher.role = 'teacher'
                existing_teacher.is_active = True
                db.session.commit()
                print("✅ Updated existing user to teacher role")
            
            # Check/create teacher profile
            profile = TeacherProfile.query.filter_by(user_id=existing_teacher.id).first()
            if not profile:
                profile = TeacherProfile(
                    user_id=existing_teacher.id,
                    department='Computer Science',
                    specialization='Database Management & SQL',
                    max_students=30,
                    bio='Experienced database instructor with 10+ years of teaching SQL, database design, and DBMS concepts.',
                    is_accepting_students=True
                )
                db.session.add(profile)
                db.session.commit()
                print("✅ Created teacher profile")
            else:
                print("ℹ️  Teacher profile already exists")
            
            print("\n" + "="*50)
            print("DEMO TEACHER ACCOUNT")
            print("="*50)
            print(f"Username: teacher1")
            print(f"Password: teacher123")
            print(f"Email: {existing_teacher.email}")
            print(f"Role: {existing_teacher.role}")
            print("="*50)
            return
        
        # Create new teacher user
        print("Creating new demo teacher account...")
        
        teacher = User(
            username='teacher1',
            email='teacher1@dbms-learning.com',
            role='teacher',
            is_active=True
        )
        teacher.set_password('teacher123')
        
        db.session.add(teacher)
        db.session.commit()
        
        print("✅ Teacher user created")
        
        # Create teacher profile
        profile = TeacherProfile(
            user_id=teacher.id,
            department='Computer Science',
            specialization='Database Management & SQL',
            max_students=30,
            bio='Experienced database instructor with 10+ years of teaching SQL, database design, and DBMS concepts. Specializing in query optimization, normalization, and practical database applications.',
            is_accepting_students=True
        )
        
        db.session.add(profile)
        db.session.commit()
        
        print("✅ Teacher profile created")
        
        print("\n" + "="*50)
        print("DEMO TEACHER ACCOUNT CREATED!")
        print("="*50)
        print(f"Username: teacher1")
        print(f"Password: teacher123")
        print(f"Email: teacher1@dbms-learning.com")
        print(f"Role: teacher")
        print(f"Department: Computer Science")
        print(f"Specialization: Database Management & SQL")
        print(f"Max Students: 30")
        print(f"Accepting Students: Yes")
        print("="*50)
        print("\n✅ You can now login with these credentials!")
        print("   URL: http://localhost:3000/login")
        print("\n📝 After login, you will be redirected to:")
        print("   http://localhost:3000/teacher/dashboard")

if __name__ == '__main__':
    create_demo_teacher()
