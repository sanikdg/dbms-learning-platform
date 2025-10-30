# 🎭 Demo Accounts - Quick Reference

## Available Demo Accounts

### 👨‍💼 **Admin Account**
```
Username: admin
Password: admin123
Role: Admin
Dashboard: /admin/dashboard
```

**Features:**
- View platform statistics
- Approve/reject teacher-student link requests
- Manage users
- View audit logs
- Platform oversight

---

### 👨‍🏫 **Teacher Account**
```
Username: teacher1
Password: teacher123
Email: teacher1@dbms-learning.com
Role: Teacher
Dashboard: /teacher/dashboard
```

**Profile:**
- Department: Computer Science
- Specialization: Database Management & SQL
- Max Students: 30
- Status: Accepting Students ✅

**Features:**
- Edit profile (department, specialization, bio, capacity)
- View all linked students
- See student progress and query history
- Add notes for each student
- View class analytics
- Unlink students

---

### 👨‍🎓 **Student Account**
```
Create your own by registering at:
http://localhost:3000/register

Default Role: Student
Dashboard: /dashboard
```

**Features:**
- Complete SQL lessons and exercises
- Find and request teachers
- Track learning progress
- View linked teachers
- Run SQL queries
- Earn points and level up

---

## 🧪 Testing the Complete System

### **1. Test Teacher Dashboard**
```
1. Login as teacher1 / teacher123
2. Should redirect to /teacher/dashboard
3. See profile with specialization
4. View analytics (0 students initially)
5. Click "Edit Profile" to update info
```

### **2. Test Student-Teacher Link**
```
1. Register new student account
2. Login as student
3. Go to "Find a Teacher"
4. Search for "teacher1"
5. Click "Request to Join"
6. Write message and send request
```

### **3. Test Admin Approval**
```
1. Logout and login as admin
2. Go to admin dashboard
3. See pending request in "Pending Link Requests"
4. Click "Approve"
5. Link is created
```

### **4. Test Teacher-Student Interaction**
```
1. Logout and login as teacher1
2. Go to teacher dashboard
3. See student in "My Students" section
4. Click "View Details"
5. See student progress, queries
6. Add notes for the student
7. Click "Save Notes"
```

---

## 🔄 Complete Workflow Test

### **Scenario: New Student Joins Teacher's Class**

**Step 1: Student Registration**
```
→ Register at /register
→ Login redirects to /dashboard
→ See "Find a Teacher" in Quick Actions
```

**Step 2: Student Requests Teacher**
```
→ Click "Find a Teacher"
→ See teacher1 in list
→ Click "Request to Join"
→ Write: "I want to learn advanced SQL"
→ Send request
```

**Step 3: Admin Reviews**
```
→ Login as admin
→ See pending request on dashboard
→ Review student and teacher info
→ Click "Approve"
→ Link created
```

**Step 4: Teacher Views Student**
```
→ Login as teacher1
→ See student in dashboard
→ Click "View All Students"
→ Click "View Details" on student
→ See tabs: Overview, Progress, Queries
→ Add notes: "Good potential, needs help with JOINs"
→ Save notes
```

**Step 5: Student Sees Teacher**
```
→ Login as student
→ Go to "My Teachers"
→ See teacher1 in "Linked Teachers" tab
→ Request status shows "Approved"
```

---

## 🎯 Quick Login URLs

| Account | Login URL |
|---------|-----------|
| Admin | http://localhost:3000/login |
| Teacher | http://localhost:3000/login |
| Student | http://localhost:3000/login |

After login, automatic redirect based on role:
- Admin → `/admin/dashboard`
- Teacher → `/teacher/dashboard`
- Student → `/dashboard`

---

## 🔧 Creating More Demo Accounts

### Create Another Teacher:
```python
# Run in backend directory
python create_demo_teacher.py
# Then manually change username in the script
```

### Convert Existing User to Teacher:
```python
from app import create_app
from models import db, User

app = create_app()
with app.app_context():
    user = User.query.filter_by(username='someuser').first()
    user.role = 'teacher'
    db.session.commit()
```

### Create Student (via UI):
```
1. Go to http://localhost:3000/register
2. Fill in details
3. Register
4. Default role is 'student'
```

---

## 📊 Account Summary

| Role | Count | Username | Password |
|------|-------|----------|----------|
| Admin | 1 | admin | admin123 |
| Teacher | 1 | teacher1 | teacher123 |
| Student | ∞ | (register) | (your choice) |

---

## 🎓 Demo Teacher Profile Details

**Teacher: teacher1**
- **Full Profile:** ✅ Complete
- **Department:** Computer Science
- **Specialization:** Database Management & SQL
- **Bio:** Experienced database instructor with 10+ years of teaching SQL, database design, and DBMS concepts. Specializing in query optimization, normalization, and practical database applications.
- **Max Students:** 30
- **Current Students:** 0 (initially)
- **Accepting Students:** Yes ✅

---

## 🚀 Quick Start Guide

### For Teachers:
1. Login with teacher1/teacher123
2. Edit profile if needed
3. Wait for student requests
4. View students once admin approves
5. Track student progress

### For Students:
1. Register new account
2. Complete some lessons
3. Find teacher1
4. Send request with message
5. Wait for admin approval
6. Start learning with teacher guidance

### For Admins:
1. Login with admin/admin123
2. Monitor platform stats
3. Review pending requests
4. Approve/reject as needed
5. View audit logs

---

## 🔐 Security Notes

⚠️ **IMPORTANT:** These are demo accounts for testing only!

**In Production:**
1. Change all default passwords
2. Use strong passwords
3. Enable email verification
4. Add rate limiting
5. Implement proper security measures

---

## ✅ System Status

**Backend:** ✅ Running on http://localhost:5000  
**Frontend:** ✅ Running on http://localhost:3000  
**Database:** ✅ Migrated with all tables  
**Demo Accounts:** ✅ Created and ready  

---

**Created:** October 29, 2024  
**Status:** ✅ READY TO USE  
**Next Step:** Login and test!
