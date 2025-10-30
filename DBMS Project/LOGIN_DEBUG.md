# Login Debugging Guide

## Step-by-Step Diagnosis

### Step 1: Check if Frontend is Running
Open a new PowerShell terminal and run:
```powershell
netstat -ano | findstr :3000
```

**Expected:** You should see output showing port 3000 is LISTENING

**If not running:**
```powershell
cd frontend
npm start
```

### Step 2: Open Browser Console
1. Open your browser to `http://localhost:3000`
2. Press **F12** to open Developer Tools
3. Go to **Console** tab
4. Keep this open while testing

### Step 3: Try to Login
1. Go to `http://localhost:3000/login`
2. Enter credentials:
   - Username: `testuser2`
   - Password: `password123`
3. Click "Sign In"

### Step 4: Check Console Output
You should see console messages like:
```
Attempting login with: testuser2
Login response: {user: {...}, access_token: "..."}
Login successful, redirecting...
```

**If you see errors instead:**
- Red error messages indicate what went wrong
- Look for "Network Error" or "CORS" errors
- Look for 401/404/500 status codes

### Step 5: Check Network Tab
1. In Developer Tools, go to **Network** tab
2. Try logging in again
3. Look for a request to `http://localhost:5000/api/auth/login`
4. Click on it to see:
   - **Status Code**: Should be 200
   - **Response**: Should have user and access_token
   - **Request Payload**: Should have username and password

## Common Issues & Fixes

### Issue 1: "Network Error" or "Failed to fetch"
**Cause:** Backend not running or wrong URL

**Fix:**
```powershell
# Check if backend is running
netstat -ano | findstr :5000

# If not, start it:
cd backend
python app.py
```

### Issue 2: CORS Error
**Cause:** CORS not configured properly

**Fix:** Check `backend/config.py` has:
```python
CORS_ORIGINS = ['http://localhost:3000']
```

### Issue 3: 401 Unauthorized
**Cause:** Wrong username or password

**Fix:** 
- Make sure you created the account first
- Or register a new account at `/register`

### Issue 4: 404 Not Found
**Cause:** Wrong API endpoint

**Fix:** Check browser console shows request to:
`http://localhost:5000/api/auth/login` (not `/auth` without `/api/`)

### Issue 5: Login succeeds but doesn't redirect
**Cause:** Navigation issue in React

**Check:**
1. Console shows "Login successful, redirecting..."
2. Check if URL changes to `/dashboard`
3. Check if user state is set (look in React DevTools)

**Fix:** Hard refresh the page (Ctrl+Shift+R)

## Manual Test

If the frontend isn't working, test the backend directly:

### Test Registration:
```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/auth/register" -Method POST -ContentType "application/json" -Body '{"username":"manualtest","email":"manual@test.com","password":"password123"}'
```

### Test Login:
```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" -Method POST -ContentType "application/json" -Body '{"username":"manualtest","password":"password123"}'
```

Both should return an `access_token`.

## What to Report

If still not working, provide:
1. **Console errors** (from F12 → Console tab)
2. **Network request details** (from F12 → Network tab)
3. **Which step fails** (registration, login, or redirect)
4. **Any error messages** shown on screen

## Quick Reset

If everything is broken, reset:
```powershell
# Stop both servers (Ctrl+C)

# Backend
cd backend
Remove-Item instance\dbms_platform.db -ErrorAction SilentlyContinue
python init_db.py
python app.py

# Frontend (in new terminal)
cd frontend
npm start
```

Then try registering a fresh account.
