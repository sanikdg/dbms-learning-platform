# Troubleshooting "Resource not found" Error

## Quick Diagnosis Steps

### 1. Check if Backend is Running
Open a terminal and run:
```powershell
netstat -ano | findstr :5000
```
- If you see output with "LISTENING", the backend is running ✓
- If no output, start the backend (see step below)

### 2. Check Backend Logs
Look at the terminal where you ran `python app.py`. The error will now show:
- **Path**: Which URL was requested
- **Method**: GET, POST, PUT, DELETE

Common issues:
- `/api/databases` vs `/api/databases/` (trailing slash)
- Wrong HTTP method (GET instead of POST)
- Typo in the URL path

### 3. Test API Endpoints Directly

Open PowerShell and test each endpoint:

```powershell
# Health check (should always work)
curl http://localhost:5000/api/health

# Get databases (no auth required)
curl http://localhost:5000/api/databases/

# Get learning modules (no auth required)
curl http://localhost:5000/api/learning/modules
```

### 4. Check Browser Console
1. Open your browser (where frontend is running)
2. Press F12 to open Developer Tools
3. Go to **Console** tab
4. Look for red error messages
5. Go to **Network** tab
6. Look for failed requests (red status codes)
7. Click on the failed request to see details

### 5. Verify Frontend is Running
```powershell
netstat -ano | findstr :3000
```
- If you see output, frontend is running ✓
- If not, start it: `cd frontend && npm start`

## Common Fixes

### Fix 1: Backend Not Running
```powershell
cd backend
python app.py
```

### Fix 2: Frontend Not Running
```powershell
cd frontend
npm start
```

### Fix 3: Database Not Initialized
```powershell
cd backend
python init_db.py
```

### Fix 4: Missing .env File
```powershell
cd backend
Copy-Item .env.example .env
```

### Fix 5: CORS Issues
Check `backend/config.py` - ensure CORS_ORIGINS includes your frontend URL:
```python
CORS_ORIGINS = ['http://localhost:3000', 'http://127.0.0.1:3000']
```

### Fix 6: Port Already in Use
If port 5000 is taken:
1. Edit `backend/app.py` (last line)
2. Change port: `app.run(debug=True, host='0.0.0.0', port=5001)`
3. Update frontend `src/services/api.js`:
   ```javascript
   const API_BASE_URL = 'http://localhost:5001/api';
   ```

## Specific Error Scenarios

### Error: "Authorization token is missing"
- You're not logged in
- Token expired
- **Fix**: Log in again through the frontend

### Error: "Resource not found" on `/api/databases/`
- Database might not be initialized
- **Fix**: Run `python init_db.py`

### Error: "Resource not found" on `/api/learning/progress`
- Requires authentication
- **Fix**: Ensure you're logged in

### Error: Network request failed / CORS error
- Backend not running
- Wrong API URL in frontend
- **Fix**: 
  1. Start backend
  2. Check `frontend/src/services/api.js` has correct URL

## Debug Mode

### Enable Detailed Logging
The backend now shows which path caused the 404 error. Check your backend terminal for messages like:
```json
{
  "error": "Resource not found",
  "path": "/api/some/wrong/path",
  "method": "GET"
}
```

This tells you exactly what URL the frontend is trying to access.

### Check All Routes
To see all available routes, visit:
```
http://localhost:5000/
```

This shows all API endpoints.

## Still Having Issues?

1. **Restart both servers**:
   ```powershell
   # Stop both (Ctrl+C in each terminal)
   # Then restart:
   
   # Terminal 1 - Backend
   cd backend
   python app.py
   
   # Terminal 2 - Frontend
   cd frontend
   npm start
   ```

2. **Clear browser cache**:
   - Press Ctrl+Shift+Delete
   - Clear cached images and files
   - Reload page (Ctrl+F5)

3. **Check for typos** in:
   - API endpoint URLs
   - Route definitions
   - Frontend API calls

4. **Verify data exists**:
   ```powershell
   cd backend
   python -c "from app import create_app; from models import db, Module, SampleDatabase; app = create_app(); app.app_context().push(); print('Modules:', Module.query.count()); print('Databases:', SampleDatabase.query.count())"
   ```
   Should show: `Modules: 2` and `Databases: 3`

## Contact Information
If the error persists, note down:
1. The exact error message from browser console
2. The path and method from backend logs
3. Which page you're on when the error occurs
4. Whether you're logged in or not
