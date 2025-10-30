"""
Check teacher-student links in the database
"""

from app import create_app
from models import db, User, TeacherStudent, TeacherLinkRequest

def check_links():
    """Check all teacher-student links"""
    app = create_app()
    
    with app.app_context():
        print("\n" + "="*60)
        print("TEACHER-STUDENT LINKS CHECK")
        print("="*60)
        
        # Get teacher1
        teacher = User.query.filter_by(username='teacher1').first()
        if not teacher:
            print("❌ Teacher 'teacher1' not found!")
            return
        
        print(f"\n✅ Teacher: {teacher.username} (ID: {teacher.id})")
        print(f"   Role: {teacher.role}")
        
        # Check link requests
        print("\n" + "-"*60)
        print("LINK REQUESTS:")
        print("-"*60)
        
        requests = TeacherLinkRequest.query.filter_by(teacher_id=teacher.id).all()
        if not requests:
            print("   No link requests found")
        else:
            for req in requests:
                student = User.query.get(req.student_id)
                print(f"\n   Request ID: {req.id}")
                print(f"   Student: {student.username if student else 'Unknown'} (ID: {req.student_id})")
                print(f"   Status: {req.status}")
                print(f"   Created: {req.created_at}")
                if req.reviewed_at:
                    print(f"   Reviewed: {req.reviewed_at}")
                if req.request_message:
                    print(f"   Message: {req.request_message}")
        
        # Check actual links
        print("\n" + "-"*60)
        print("ACTUAL TEACHER-STUDENT LINKS:")
        print("-"*60)
        
        links = TeacherStudent.query.filter_by(teacher_id=teacher.id).all()
        if not links:
            print("   ❌ No links found!")
            print("\n   This is the problem - links should be created when admin approves.")
        else:
            for link in links:
                student = User.query.get(link.student_id)
                print(f"\n   Link ID: {link.id}")
                print(f"   Student: {student.username if student else 'Unknown'} (ID: {link.student_id})")
                print(f"   Linked At: {link.linked_at}")
                print(f"   Is Active: {link.is_active}")
                print(f"   Notes: {link.notes or 'None'}")
        
        # Check all students
        print("\n" + "-"*60)
        print("ALL STUDENTS IN SYSTEM:")
        print("-"*60)
        
        students = User.query.filter_by(role='student').all()
        if not students:
            print("   No students found")
        else:
            for student in students:
                print(f"\n   {student.username} (ID: {student.id})")
                print(f"   Email: {student.email}")
                
                # Check if they have requests
                student_requests = TeacherLinkRequest.query.filter_by(
                    student_id=student.id,
                    teacher_id=teacher.id
                ).all()
                
                if student_requests:
                    for req in student_requests:
                        print(f"   → Request: {req.status}")
                
                # Check if they have links
                student_links = TeacherStudent.query.filter_by(
                    student_id=student.id,
                    teacher_id=teacher.id
                ).all()
                
                if student_links:
                    for link in student_links:
                        print(f"   → Link: Active={link.is_active}")
        
        print("\n" + "="*60)
        print("SUMMARY:")
        print("="*60)
        print(f"Total Requests: {len(requests)}")
        print(f"Total Links: {len(links)}")
        print(f"Active Links: {len([l for l in links if l.is_active])}")
        print("="*60 + "\n")

if __name__ == '__main__':
    check_links()
