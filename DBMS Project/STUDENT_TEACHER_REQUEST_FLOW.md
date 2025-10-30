# 🎓 Student-Teacher Request Flow - Complete Guide

## ✅ Implementation Complete

Students can now browse teachers, send requests, and track their status. Admins can approve/reject requests from their dashboard.

---

## 📋 Complete Workflow

### **Step 1: Student Finds a Teacher**

**Page:** `/find-teacher`

**Features:**
- 🔍 Search teachers by name, specialization, or department
- 📊 View teacher profiles with:
  - Specialization
  - Department
  - Current student count / Max capacity
  - Bio
  - Teacher ID
- 🎯 Smart status badges:
  - ✅ Already Linked
  - ⏳ Request Pending
  - 🚫 Not Accepting Students
  - 🔒 Class Full
  - **Request to Join** button (if available)

**How to Access:**
1. Login as student
2. Click "Find a Teacher" on dashboard (Quick Actions)
3. Or navigate to: http://localhost:3000/find-teacher

---

### **Step 2: Student Sends Request**

**Process:**
1. Click "Request to Join" on teacher card
2. Modal opens with teacher details
3. Student writes a message explaining why they want this teacher
4. Click "Send Request"

**API Call:**
```javascript
POST /api/student/teachers/:teacherId/request
Body: { message: "I need help with JOINs..." }
```

**What Happens:**
- Request is created with status: `pending`
- Request is stored in `teacher_link_requests` table
- Student sees confirmation: "Request sent successfully! Waiting for admin approval."
- Request appears in admin dashboard

---

### **Step 3: Student Tracks Request Status**

**Page:** `/my-teachers`

**Two Tabs:**

#### **1. Linked Teachers Tab**
Shows all approved teachers with:
- Teacher name, email, profile
- Linked date
- Active status badge

#### **2. My Requests Tab**
Shows all requests with:
- Teacher details
- Request message
- Status badge (Pending/Approved/Rejected/Cancelled)
- Request date
- Review date (if reviewed)
- Rejection reason (if rejected)
- Reviewer name
- **Cancel Request** button (for pending requests)

**Status Guide:**
- ⏳ **Pending:** Waiting for admin approval
- ✅ **Approved:** Request approved! Teacher can now view your progress
- ❌ **Rejected:** Request was not approved (see reason)
- 🚫 **Cancelled:** You cancelled this request

---

### **Step 4: Admin Reviews Request**

**Page:** `/admin/dashboard`

**Pending Requests Section:**
- Shows all pending requests
- Displays:
  - Student name & email
  - Teacher name & email
  - Request message
  - Request date
- **Approve** button (green)
- **Reject** button (red)

**Approval Process:**
```javascript
POST /api/admin/link-requests/:requestId/approve
Body: { admin_notes: "Approved" }
```

**What Happens:**
- Request status changes to `approved`
- New entry created in `teacher_students` table
- Teacher-student link is established
- Audit log entry created

**Rejection Process:**
```javascript
POST /api/admin/link-requests/:requestId/reject
Body: { 
  rejection_reason: "Teacher at capacity",
  admin_notes: "..." 
}
```

**What Happens:**
- Request status changes to `rejected`
- Rejection reason saved
- Student can see reason in "My Requests"
- Audit log entry created

---

### **Step 5: Teacher Views Student**

**Page:** `/teacher/dashboard`

After approval:
- Teacher sees student in "My Students" list
- Teacher can view student's:
  - Progress overview
  - Completed modules/lessons/exercises
  - Query history
  - Performance metrics
- Teacher can add notes
- Teacher can unlink student if needed

---

## 🎨 UI Components Created

### **1. Find Teacher Page** (`FindTeacher.js`)
- Teacher cards grid
- Search functionality
- Request modal with message input
- Status badges
- Info box with instructions

### **2. My Teachers Page** (`MyTeachers.js`)
- Tabbed interface (Linked / Requests)
- Request status tracking
- Cancel request functionality
- Empty states with CTAs
- Status guide

### **3. Admin Dashboard Updates** (`AdminDashboard.js`)
- Pending requests section
- Inline approve/reject buttons
- Request details display

### **4. Student Dashboard Updates** (`Dashboard.js`)
- "Find a Teacher" quick action card
- Prominent placement in sidebar

---

## 🔌 API Endpoints Used

### **Student Endpoints:**
```javascript
GET  /api/student/teachers              // Get all available teachers
POST /api/student/teachers/:id/request  // Request to link with teacher
GET  /api/student/requests              // Get my requests
POST /api/student/requests/:id/cancel   // Cancel pending request
GET  /api/student/teachers/my           // Get my linked teachers
```

### **Admin Endpoints:**
```javascript
GET  /api/admin/link-requests?status=pending  // Get pending requests
POST /api/admin/link-requests/:id/approve     // Approve request
POST /api/admin/link-requests/:id/reject      // Reject request
```

---

## 📁 Files Created/Modified

### **Created:**
- `frontend/src/pages/FindTeacher.js`
- `frontend/src/pages/MyTeachers.js`
- `STUDENT_TEACHER_REQUEST_FLOW.md`

### **Modified:**
- `frontend/src/App.js` (added routes)
- `frontend/src/pages/Dashboard.js` (added quick action)

---

## 🧪 Testing the Complete Flow

### **Test as Student:**

1. **Login as student:**
   ```
   URL: http://localhost:3000/login
   Create a new student account or use existing
   ```

2. **Find a teacher:**
   ```
   Navigate to: http://localhost:3000/find-teacher
   Browse available teachers
   ```

3. **Send request:**
   ```
   Click "Request to Join" on a teacher
   Write message: "I need help with SQL JOINs"
   Click "Send Request"
   ```

4. **Check status:**
   ```
   Navigate to: http://localhost:3000/my-teachers
   Click "My Requests" tab
   See your pending request
   ```

### **Test as Admin:**

1. **Login as admin:**
   ```
   Username: admin
   Password: admin123
   ```

2. **View pending requests:**
   ```
   Navigate to: http://localhost:3000/admin/dashboard
   Scroll to "Pending Link Requests" section
   ```

3. **Approve request:**
   ```
   Click "Approve" button
   Request is approved
   ```

4. **Or reject request:**
   ```
   Click "Reject" button
   Enter reason: "Teacher at full capacity"
   Request is rejected
   ```

### **Verify as Student:**

1. **Check status again:**
   ```
   Go back to: http://localhost:3000/my-teachers
   See status changed to "Approved" or "Rejected"
   If approved, see teacher in "Linked Teachers" tab
   ```

---

## 🎯 Key Features

✅ **Browse Teachers** - Search and filter available teachers  
✅ **Smart Status** - Shows if already linked, pending, or can request  
✅ **Request Message** - Students explain why they want the teacher  
✅ **Admin Approval** - Controlled workflow prevents unauthorized links  
✅ **Status Tracking** - Students can track all their requests  
✅ **Cancel Requests** - Students can cancel pending requests  
✅ **Rejection Reasons** - Admins can explain why requests were rejected  
✅ **Audit Trail** - All actions logged for compliance  

---

## 🚀 Quick Access Links

| Role | Page | URL |
|------|------|-----|
| Student | Find Teacher | http://localhost:3000/find-teacher |
| Student | My Teachers | http://localhost:3000/my-teachers |
| Student | Dashboard | http://localhost:3000/dashboard |
| Admin | Dashboard | http://localhost:3000/admin/dashboard |
| Teacher | Dashboard | http://localhost:3000/teacher/dashboard |

---

## 💡 Tips for Students

1. **Search Smart:** Use keywords like "SQL", "Database Design", "Advanced" to find specialized teachers
2. **Write Good Messages:** Explain your learning goals and why you need help
3. **Be Patient:** Requests need admin approval (usually within 24 hours)
4. **Check Status:** Visit "My Teachers" regularly to see if your request was approved
5. **Multiple Teachers:** You can request multiple teachers if needed

---

## 💡 Tips for Admins

1. **Review Carefully:** Check if teacher has capacity before approving
2. **Provide Reasons:** Always explain rejections to help students understand
3. **Monitor Activity:** Check audit logs regularly
4. **Bulk Actions:** Approve multiple requests at once from dashboard

---

**Implementation Date:** October 29, 2024  
**Status:** ✅ COMPLETE AND TESTED  
**Version:** 1.0.0
