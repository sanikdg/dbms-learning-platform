# DBMS Interactive Learning Platform - Setup Guide

## Prerequisites

Before you begin, ensure you have the following installed:
- **Python 3.8+** - [Download](https://www.python.org/downloads/)
- **Node.js 16+** - [Download](https://nodejs.org/)
- **pip** (Python package manager)
- **npm** or **yarn** (Node package manager)

## Backend Setup

### Step 1: Navigate to Backend Directory
```bash
cd backend
```

### Step 2: Create Virtual Environment (Recommended)
```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

### Step 3: Install Dependencies
```bash
pip install -r requirements.txt
```

### Step 4: Set Up Environment Variables
Create a `.env` file in the backend directory:
```bash
cp .env.example .env
```

Edit `.env` and update the values:
```
SECRET_KEY=your-secret-key-here
JWT_SECRET_KEY=your-jwt-secret-key-here
```

### Step 5: Initialize Database
```bash
python init_db.py
```

This will:
- Create all database tables
- Generate sample databases (University, Library, E-commerce)
- Populate learning modules and lessons
- Create achievements

### Step 6: Run Backend Server
```bash
python app.py
```

The backend API will be available at: `http://localhost:5000`

## Frontend Setup

### Step 1: Navigate to Frontend Directory
Open a new terminal window:
```bash
cd frontend
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Start Development Server
```bash
npm start
```

The frontend will be available at: `http://localhost:3000`

## Verification

1. **Backend Health Check**
   - Open browser: `http://localhost:5000/api/health`
   - Should return: `{"status": "healthy", "message": "DBMS Learning Platform API is running"}`

2. **Frontend**
   - Open browser: `http://localhost:3000`
   - You should see the home page

## First Steps

1. **Register an Account**
   - Click "Sign Up" on the home page
   - Fill in username, email, and password
   - You'll be automatically logged in

2. **Explore Sample Databases**
   - Go to SQL Editor
   - Select a database from the dropdown
   - Try running sample queries

3. **Start Learning**
   - Navigate to Learning Modules
   - Choose a module to begin
   - Complete lessons and exercises

## Troubleshooting

### Backend Issues

**Port 5000 already in use:**
```bash
# Change port in app.py (last line)
app.run(debug=True, host='0.0.0.0', port=5001)
```

**Database errors:**
```bash
# Delete existing database and reinitialize
rm dbms_platform.db
python init_db.py
```

**Module import errors:**
```bash
# Ensure virtual environment is activated
# Reinstall dependencies
pip install -r requirements.txt --force-reinstall
```

### Frontend Issues

**Port 3000 already in use:**
- The app will prompt to use a different port
- Or set PORT environment variable: `set PORT=3001` (Windows) or `export PORT=3001` (Mac/Linux)

**Module not found errors:**
```bash
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

**CORS errors:**
- Ensure backend is running on port 5000
- Check CORS_ORIGINS in backend/config.py

## Database Configuration

### Using MySQL (Optional)

1. Install MySQL Server
2. Create database:
```sql
CREATE DATABASE dbms_learning;
```

3. Update `.env`:
```
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=your_username
MYSQL_PASSWORD=your_password
MYSQL_DATABASE=dbms_learning
```

### Using PostgreSQL (Optional)

1. Install PostgreSQL
2. Create database:
```sql
CREATE DATABASE dbms_learning;
```

3. Update `.env`:
```
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_USER=your_username
POSTGRES_PASSWORD=your_password
POSTGRES_DATABASE=dbms_learning
```

## Production Deployment

### Backend

1. Set environment to production:
```bash
export FLASK_ENV=production
```

2. Use a production WSGI server (e.g., Gunicorn):
```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

### Frontend

1. Build production bundle:
```bash
npm run build
```

2. Serve with a web server (e.g., Nginx, Apache)

## Features Overview

### SQL Editor
- Monaco Editor with syntax highlighting
- Multiple database support (SQLite, MySQL, PostgreSQL)
- Real-time query execution
- Query history tracking
- Automatic data visualization

### Learning Modules
- Progressive learning path (Beginner → Intermediate → Advanced)
- Interactive tutorials with code examples
- Practice exercises with instant feedback
- Progress tracking

### Visualizations
- Automatic chart recommendations based on query results
- Bar, Line, Pie, and Scatter charts
- Interactive Chart.js visualizations
- Data summary statistics

### Projects
- Create and manage database projects
- Save queries and schemas
- Share projects with others

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile

### Query Execution
- `POST /api/query/execute` - Execute SQL query
- `POST /api/query/format` - Format SQL query
- `GET /api/query/history` - Get query history

### Learning
- `GET /api/learning/modules` - Get all modules
- `GET /api/learning/modules/:id` - Get module details
- `GET /api/learning/lessons/:id` - Get lesson details
- `POST /api/learning/exercises/:id/submit` - Submit exercise

### Databases
- `GET /api/databases/` - Get all sample databases
- `GET /api/databases/:id/schema` - Get database schema

### Projects
- `GET /api/projects/` - Get user projects
- `POST /api/projects/` - Create project
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review error messages in browser console (F12)
3. Check backend logs in terminal

## Next Steps

- Add more learning modules and exercises
- Implement additional database types
- Add collaborative features
- Create mobile-responsive design improvements
- Add export functionality for query results
- Implement advanced visualization options

Happy Learning! 🎓
