"""
Apply database migration for multi-role system
This script adds the necessary tables and columns for the teacher-student-admin system
"""

from app import create_app
from models import db, User, TeacherStudent, TeacherLinkRequest, AuditLog, TeacherProfile
from sqlalchemy import text
import os

def apply_migration():
    """Apply the multi-role system migration"""
    app = create_app()
    with app.app_context():
        print("🔄 Starting migration: Multi-Role System...")
        
        try:
            # Create all new tables
            print("📋 Creating new tables...")
            db.create_all()
            print("✅ Tables created successfully")
            
            # Add role and is_active columns to existing users if they don't exist
            print("📋 Checking user table columns...")
            with db.engine.connect() as conn:
                # Check if role column exists (SQLite)
                result = conn.execute(text("""
                    SELECT COUNT(*) as count 
                    FROM pragma_table_info('users') 
                    WHERE name = 'role'
                """))
                role_exists = result.fetchone()[0] > 0
                
                if not role_exists:
                    print("➕ Adding 'role' column to users table...")
                    conn.execute(text("""
                        ALTER TABLE users 
                        ADD COLUMN role VARCHAR(20) NOT NULL DEFAULT 'student'
                    """))
                    conn.commit()
                    print("✅ Role column added")
                else:
                    print("ℹ️  Role column already exists")
                
                # Check if is_active column exists
                result = conn.execute(text("""
                    SELECT COUNT(*) as count 
                    FROM pragma_table_info('users') 
                    WHERE name = 'is_active'
                """))
                is_active_exists = result.fetchone()[0] > 0
                
                if not is_active_exists:
                    print("➕ Adding 'is_active' column to users table...")
                    conn.execute(text("""
                        ALTER TABLE users 
                        ADD COLUMN is_active BOOLEAN NOT NULL DEFAULT 1
                    """))
                    conn.commit()
                    print("✅ is_active column added")
                else:
                    print("ℹ️  is_active column already exists")
            
            # Create default admin user if doesn't exist
            print("👤 Checking for admin user...")
            admin = User.query.filter_by(username='admin').first()
            if not admin:
                print("➕ Creating default admin user...")
                admin = User(
                    username='admin',
                    email='admin@dbms-learning.com',
                    role='admin',
                    is_active=True
                )
                admin.set_password('admin123')  # CHANGE THIS IN PRODUCTION!
                db.session.add(admin)
                db.session.commit()
                print("✅ Admin user created (username: admin, password: admin123)")
                print("⚠️  IMPORTANT: Change the admin password in production!")
            else:
                # Update existing admin to have admin role
                if admin.role != 'admin':
                    admin.role = 'admin'
                    admin.is_active = True
                    db.session.commit()
                    print("✅ Existing admin user updated with admin role")
                else:
                    print("ℹ️  Admin user already exists")
            
            # Log the migration
            print("📝 Logging migration...")
            audit_entry = AuditLog(
                action_type='system_migration',
                performed_by=admin.id,
                details='{"migration": "001_add_multi_role_system", "description": "Added multi-role system with teacher-student linking"}',
                severity='info'
            )
            db.session.add(audit_entry)
            db.session.commit()
            
            print("\n✅ Migration completed successfully!")
            print("\n📊 Summary:")
            print(f"   - Users table updated with role and is_active columns")
            print(f"   - Created teacher_students table")
            print(f"   - Created teacher_link_requests table")
            print(f"   - Created audit_log table")
            print(f"   - Created teacher_profiles table")
            print(f"   - Admin user ready (username: admin)")
            print("\n🎉 Multi-role system is now active!")
            
        except Exception as e:
            print(f"\n❌ Migration failed: {str(e)}")
            db.session.rollback()
            raise

if __name__ == '__main__':
    apply_migration()
