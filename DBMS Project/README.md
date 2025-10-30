# DBMS Interactive Learning Platform

A comprehensive Database Management System Learning Platform that combines theoretical knowledge with practical hands-on experience.

## Features

- **Interactive Learning Modules**: Step-by-step tutorials covering DBMS concepts
- **SQL Practice Environment**: Browser-based query editor with real-time execution
- **Multi-Database Support**: Practice with MySQL, PostgreSQL, and SQLite
- **Advanced Visualizations**: Automatic chart generation from query results
- **Project-Based Learning**: Guided projects and challenges
- **Progress Tracking**: Monitor your learning journey
- **Sample Databases**: Pre-loaded real-world datasets

## Tech Stack

### Backend
- Python 3.8+
- Flask (REST API)
- SQLAlchemy (ORM)
- SQLite, MySQL, PostgreSQL support
- JWT Authentication

### Frontend
- React 18
- Monaco Editor (SQL syntax highlighting)
- Chart.js & Recharts (Data visualization)
- TailwindCSS (Styling)
- Axios (API calls)

## Installation

### Prerequisites
- Python 3.8 or higher
- Node.js 16 or higher
- npm or yarn

### Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python init_db.py
python app.py
```

The backend will run on `http://localhost:5000`

### Frontend Setup

```bash
cd frontend
npm install
npm start
```

The frontend will run on `http://localhost:3000`

## Project Structure

```
DBMS-Project/
├── backend/
│   ├── app.py                 # Main Flask application
│   ├── config.py              # Configuration settings
│   ├── models.py              # Database models
│   ├── routes/                # API routes
│   ├── services/              # Business logic
│   ├── sample_databases/      # Pre-loaded datasets
│   └── requirements.txt       # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── pages/             # Page components
│   │   ├── services/          # API services
│   │   ├── utils/             # Utility functions
│   │   └── App.js             # Main React component
│   ├── public/
│   └── package.json           # Node dependencies
└── README.md
```

## Usage

1. **Register/Login**: Create an account to track your progress
2. **Start Learning**: Navigate to the Learning Modules section
3. **Practice SQL**: Use the SQL Editor to write and execute queries
4. **Visualize Results**: Automatically generate charts from your query results
5. **Complete Projects**: Work through guided database design projects
6. **Track Progress**: Monitor your achievements and completed modules

## Sample Databases

The platform includes several pre-loaded databases:
- **University Management**: Student enrollment and course management
- **Library System**: Book inventory and lending operations
- **Hospital Database**: Patient records and appointments
- **E-commerce Platform**: Product catalog and order processing
- **Banking System**: Account and transaction management

## Features in Detail

### SQL Editor
- Syntax highlighting
- Auto-completion
- Query history
- Error detection
- Performance metrics

### Visualization Engine
- Automatic chart type selection
- Interactive charts (bar, line, pie, scatter)
- Export capabilities
- Real-time updates

### Learning Modules
- Beginner to Advanced topics
- Interactive tutorials
- Code examples
- Quizzes and assessments
- Progress tracking

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License

## Contact

For questions or support, please open an issue on GitHub.
