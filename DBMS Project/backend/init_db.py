"""Initialize database with sample data"""
from app import create_app
from models import db, Module, Lesson, Exercise, SampleDatabase, Achievement
import json
import os
import sqlite3

def create_sample_databases():
    """Create sample SQLite databases"""
    os.makedirs('sample_databases', exist_ok=True)
    
    # 1. University Database
    conn = sqlite3.connect('sample_databases/university.db')
    cursor = conn.cursor()
    
    cursor.executescript('''
        CREATE TABLE IF NOT EXISTS students (
            student_id INTEGER PRIMARY KEY,
            first_name TEXT NOT NULL,
            last_name TEXT NOT NULL,
            email TEXT UNIQUE,
            enrollment_date DATE,
            major TEXT
        );
        
        CREATE TABLE IF NOT EXISTS courses (
            course_id INTEGER PRIMARY KEY,
            course_code TEXT UNIQUE NOT NULL,
            course_name TEXT NOT NULL,
            credits INTEGER,
            department TEXT
        );
        
        CREATE TABLE IF NOT EXISTS enrollments (
            enrollment_id INTEGER PRIMARY KEY,
            student_id INTEGER,
            course_id INTEGER,
            semester TEXT,
            grade TEXT,
            FOREIGN KEY (student_id) REFERENCES students(student_id),
            FOREIGN KEY (course_id) REFERENCES courses(course_id)
        );
        
        INSERT INTO students VALUES 
            (1, 'John', 'Doe', 'john.doe@university.edu', '2022-09-01', 'Computer Science'),
            (2, 'Jane', 'Smith', 'jane.smith@university.edu', '2022-09-01', 'Mathematics'),
            (3, 'Bob', 'Johnson', 'bob.j@university.edu', '2023-01-15', 'Computer Science'),
            (4, 'Alice', 'Williams', 'alice.w@university.edu', '2021-09-01', 'Physics'),
            (5, 'Charlie', 'Brown', 'charlie.b@university.edu', '2023-09-01', 'Engineering');
        
        INSERT INTO courses VALUES
            (1, 'CS101', 'Introduction to Programming', 3, 'Computer Science'),
            (2, 'CS201', 'Data Structures', 4, 'Computer Science'),
            (3, 'MATH101', 'Calculus I', 4, 'Mathematics'),
            (4, 'PHYS101', 'Physics I', 4, 'Physics'),
            (5, 'CS301', 'Database Systems', 3, 'Computer Science');
        
        INSERT INTO enrollments VALUES
            (1, 1, 1, 'Fall 2022', 'A'),
            (2, 1, 2, 'Spring 2023', 'B+'),
            (3, 2, 3, 'Fall 2022', 'A'),
            (4, 3, 1, 'Spring 2023', 'A-'),
            (5, 4, 4, 'Fall 2021', 'B'),
            (6, 1, 5, 'Fall 2023', 'A'),
            (7, 3, 2, 'Fall 2023', 'B+');
    ''')
    
    conn.commit()
    conn.close()
    
    # 2. Library Database
    conn = sqlite3.connect('sample_databases/library.db')
    cursor = conn.cursor()
    
    cursor.executescript('''
        CREATE TABLE IF NOT EXISTS books (
            book_id INTEGER PRIMARY KEY,
            title TEXT NOT NULL,
            author TEXT NOT NULL,
            isbn TEXT UNIQUE,
            publication_year INTEGER,
            category TEXT,
            available_copies INTEGER
        );
        
        CREATE TABLE IF NOT EXISTS members (
            member_id INTEGER PRIMARY KEY,
            name TEXT NOT NULL,
            email TEXT UNIQUE,
            phone TEXT,
            membership_date DATE
        );
        
        CREATE TABLE IF NOT EXISTS loans (
            loan_id INTEGER PRIMARY KEY,
            book_id INTEGER,
            member_id INTEGER,
            loan_date DATE,
            due_date DATE,
            return_date DATE,
            FOREIGN KEY (book_id) REFERENCES books(book_id),
            FOREIGN KEY (member_id) REFERENCES members(member_id)
        );
        
        INSERT INTO books VALUES
            (1, 'Database System Concepts', 'Silberschatz', '978-0073523323', 2019, 'Computer Science', 3),
            (2, 'Clean Code', 'Robert Martin', '978-0132350884', 2008, 'Programming', 5),
            (3, 'The Pragmatic Programmer', 'Hunt & Thomas', '978-0135957059', 2019, 'Programming', 2),
            (4, 'Introduction to Algorithms', 'Cormen', '978-0262033848', 2009, 'Computer Science', 4),
            (5, 'Design Patterns', 'Gang of Four', '978-0201633610', 1994, 'Software Engineering', 2);
        
        INSERT INTO members VALUES
            (1, 'Emily Davis', 'emily.d@email.com', '555-0101', '2023-01-15'),
            (2, 'Michael Chen', 'michael.c@email.com', '555-0102', '2023-02-20'),
            (3, 'Sarah Wilson', 'sarah.w@email.com', '555-0103', '2023-03-10'),
            (4, 'David Lee', 'david.l@email.com', '555-0104', '2023-04-05');
        
        INSERT INTO loans VALUES
            (1, 1, 1, '2024-01-10', '2024-01-24', '2024-01-22'),
            (2, 2, 2, '2024-01-15', '2024-01-29', NULL),
            (3, 3, 1, '2024-01-20', '2024-02-03', NULL),
            (4, 4, 3, '2024-01-12', '2024-01-26', '2024-01-25'),
            (5, 5, 4, '2024-01-18', '2024-02-01', NULL);
    ''')
    
    conn.commit()
    conn.close()
    
    # 3. E-commerce Database
    conn = sqlite3.connect('sample_databases/ecommerce.db')
    cursor = conn.cursor()
    
    cursor.executescript('''
        CREATE TABLE IF NOT EXISTS customers (
            customer_id INTEGER PRIMARY KEY,
            name TEXT NOT NULL,
            email TEXT UNIQUE,
            city TEXT,
            country TEXT
        );
        
        CREATE TABLE IF NOT EXISTS products (
            product_id INTEGER PRIMARY KEY,
            product_name TEXT NOT NULL,
            category TEXT,
            price REAL,
            stock_quantity INTEGER
        );
        
        CREATE TABLE IF NOT EXISTS orders (
            order_id INTEGER PRIMARY KEY,
            customer_id INTEGER,
            order_date DATE,
            total_amount REAL,
            status TEXT,
            FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
        );
        
        CREATE TABLE IF NOT EXISTS order_items (
            item_id INTEGER PRIMARY KEY,
            order_id INTEGER,
            product_id INTEGER,
            quantity INTEGER,
            price REAL,
            FOREIGN KEY (order_id) REFERENCES orders(order_id),
            FOREIGN KEY (product_id) REFERENCES products(product_id)
        );
        
        INSERT INTO customers VALUES
            (1, 'Alex Turner', 'alex.t@email.com', 'New York', 'USA'),
            (2, 'Maria Garcia', 'maria.g@email.com', 'Los Angeles', 'USA'),
            (3, 'James Wilson', 'james.w@email.com', 'London', 'UK'),
            (4, 'Sophie Martin', 'sophie.m@email.com', 'Paris', 'France');
        
        INSERT INTO products VALUES
            (1, 'Laptop', 'Electronics', 999.99, 50),
            (2, 'Smartphone', 'Electronics', 699.99, 100),
            (3, 'Headphones', 'Electronics', 149.99, 200),
            (4, 'Desk Chair', 'Furniture', 299.99, 30),
            (5, 'Monitor', 'Electronics', 399.99, 75);
        
        INSERT INTO orders VALUES
            (1, 1, '2024-01-15', 1149.98, 'Delivered'),
            (2, 2, '2024-01-16', 699.99, 'Shipped'),
            (3, 1, '2024-01-18', 449.98, 'Processing'),
            (4, 3, '2024-01-20', 999.99, 'Delivered');
        
        INSERT INTO order_items VALUES
            (1, 1, 1, 1, 999.99),
            (2, 1, 3, 1, 149.99),
            (3, 2, 2, 1, 699.99),
            (4, 3, 3, 3, 149.99),
            (5, 4, 1, 1, 999.99);
    ''')
    
    conn.commit()
    conn.close()
    
    print("Sample databases created successfully!")

def init_learning_content():
    """Initialize learning modules, lessons, and exercises"""
    
    # Module 1: SQL Basics
    module1 = Module(
        title="SQL Fundamentals",
        description="Learn the basics of SQL and database querying",
        level="beginner",
        order=1,
        content=json.dumps({
            "overview": "Introduction to SQL and relational databases",
            "objectives": [
                "Understand what SQL is and why it's important",
                "Learn basic SQL syntax",
                "Write simple SELECT queries"
            ]
        })
    )
    db.session.add(module1)
    db.session.flush()
    
    # Lesson 1.1: Introduction to SQL
    lesson1_1 = Lesson(
        module_id=module1.id,
        title="Introduction to SQL",
        content="""
        <h2>What is SQL?</h2>
        <p>SQL (Structured Query Language) is a standard language for managing and manipulating relational databases.</p>
        
        <h3>Key Concepts:</h3>
        <ul>
            <li><strong>Database:</strong> A collection of organized data</li>
            <li><strong>Table:</strong> A collection of related data in rows and columns</li>
            <li><strong>Row:</strong> A single record in a table</li>
            <li><strong>Column:</strong> A field in a table</li>
        </ul>
        
        <h3>Basic SQL Commands:</h3>
        <ul>
            <li><strong>SELECT:</strong> Retrieve data from a database</li>
            <li><strong>INSERT:</strong> Add new data</li>
            <li><strong>UPDATE:</strong> Modify existing data</li>
            <li><strong>DELETE:</strong> Remove data</li>
        </ul>
        """,
        code_examples=json.dumps([
            {
                "title": "Simple SELECT query",
                "code": "SELECT * FROM students;",
                "explanation": "Retrieves all columns and rows from the students table"
            },
            {
                "title": "SELECT specific columns",
                "code": "SELECT first_name, last_name FROM students;",
                "explanation": "Retrieves only first_name and last_name columns"
            }
        ]),
        order=1,
        estimated_time=15
    )
    db.session.add(lesson1_1)
    db.session.flush()
    
    # Exercise 1.1.1
    exercise1_1_1 = Exercise(
        lesson_id=lesson1_1.id,
        title="Your First SELECT Query",
        description="Write a query to retrieve all data from the students table",
        difficulty="easy",
        question="Write a SQL query to select all columns from the 'students' table.",
        expected_output=json.dumps([]),
        hints=json.dumps([
            "Use the SELECT keyword",
            "Use * to select all columns",
            "Don't forget the FROM clause"
        ]),
        solution="SELECT * FROM students;",
        points=10
    )
    db.session.add(exercise1_1_1)
    
    # Lesson 1.2: Filtering Data
    lesson1_2 = Lesson(
        module_id=module1.id,
        title="Filtering Data with WHERE",
        content="""
        <h2>The WHERE Clause</h2>
        <p>The WHERE clause is used to filter records based on specific conditions.</p>
        
        <h3>Comparison Operators:</h3>
        <ul>
            <li><strong>=</strong> Equal to</li>
            <li><strong>!=</strong> or <strong>&lt;&gt;</strong> Not equal to</li>
            <li><strong>&gt;</strong> Greater than</li>
            <li><strong>&lt;</strong> Less than</li>
            <li><strong>&gt;=</strong> Greater than or equal to</li>
            <li><strong>&lt;=</strong> Less than or equal to</li>
        </ul>
        
        <h3>Logical Operators:</h3>
        <ul>
            <li><strong>AND:</strong> All conditions must be true</li>
            <li><strong>OR:</strong> At least one condition must be true</li>
            <li><strong>NOT:</strong> Negates a condition</li>
        </ul>
        """,
        code_examples=json.dumps([
            {
                "title": "Filter by condition",
                "code": "SELECT * FROM students WHERE major = 'Computer Science';",
                "explanation": "Retrieves only Computer Science students"
            },
            {
                "title": "Multiple conditions",
                "code": "SELECT * FROM students WHERE major = 'Computer Science' AND enrollment_date >= '2023-01-01';",
                "explanation": "Retrieves CS students enrolled after 2023"
            }
        ]),
        order=2,
        estimated_time=20
    )
    db.session.add(lesson1_2)
    db.session.flush()
    
    # Exercise 1.2.1
    exercise1_2_1 = Exercise(
        lesson_id=lesson1_2.id,
        title="Filter Students by Major",
        description="Write a query to find all Computer Science students",
        difficulty="easy",
        question="Write a SQL query to select all students whose major is 'Computer Science'.",
        expected_output=json.dumps([]),
        hints=json.dumps([
            "Use the WHERE clause",
            "Use = for exact match",
            "String values need quotes"
        ]),
        solution="SELECT * FROM students WHERE major = 'Computer Science';",
        points=15
    )
    db.session.add(exercise1_2_1)
    
    # Module 2: Interactive SQL Basics
    module2 = Module(
        title="Interactive SQL Fundamentals",
        description="Hands-on practice with visual feedback and real-time execution",
        level="beginner",
        order=2,
        learning_path="fundamentals",
        estimated_time=60,
        content=json.dumps({
            "overview": "Interactive learning with immediate feedback",
            "objectives": [
                "Practice SQL with real databases",
                "Get instant feedback on queries",
                "Learn through visual examples"
            ],
            "features": [
                "Live code execution",
                "Interactive schema explorer",
                "Step-by-step tutorials",
                "Visual query results"
            ]
        })
    )
    db.session.add(module2)
    db.session.flush()
    
    # Module 3: Advanced SQL Techniques
    module3 = Module(
        title="Advanced SQL Mastery",
        description="Master complex queries, joins, and database optimization",
        level="advanced",
        order=3,
        learning_path="advanced",
        estimated_time=90,
        content=json.dumps({
            "overview": "Advanced querying techniques and optimization",
            "objectives": [
                "Master complex JOIN operations",
                "Use advanced aggregate functions",
                "Write efficient subqueries",
                "Optimize query performance"
            ],
            "features": [
                "Performance analysis",
                "Query optimization tips",
                "Complex scenario practice",
                "Real-world case studies"
            ]
        })
    )
    db.session.add(module3)
    db.session.flush()
    
    # Module 4: Database Design Principles
    module4 = Module(
        title="Database Design & Modeling",
        description="Learn to design efficient and normalized database schemas",
        level="intermediate",
        order=4,
        learning_path="specialization",
        estimated_time=75,
        content=json.dumps({
            "overview": "Database design principles and normalization",
            "objectives": [
                "Understand database normalization",
                "Design efficient schemas",
                "Create relationships between tables",
                "Apply best practices"
            ],
            "features": [
                "Interactive ER diagrams",
                "Schema design tools",
                "Normalization exercises",
                "Real-world examples"
            ]
        })
    )
    db.session.add(module4)
    db.session.flush()
    
    # Module 5: SQL Performance & Optimization
    module5 = Module(
        title="SQL Performance Optimization",
        description="Advanced techniques for writing efficient and fast SQL queries",
        level="advanced",
        order=5,
        learning_path="specialization",
        estimated_time=120,
        content=json.dumps({
            "overview": "Query optimization and performance tuning",
            "objectives": [
                "Analyze query execution plans",
                "Optimize slow queries",
                "Use indexes effectively",
                "Monitor database performance"
            ],
            "features": [
                "Execution plan analysis",
                "Performance benchmarking",
                "Index optimization",
                "Query profiling tools"
            ]
        })
    )
    db.session.add(module5)
    db.session.flush()
    
    # Lesson 2.1: JOIN Operations
    lesson2_1 = Lesson(
        module_id=module2.id,
        title="Understanding JOINs",
        content="""
        <h2>JOIN Operations</h2>
        <p>JOINs are used to combine rows from two or more tables based on a related column.</p>
        
        <h3>Types of JOINs:</h3>
        <ul>
            <li><strong>INNER JOIN:</strong> Returns matching records from both tables</li>
            <li><strong>LEFT JOIN:</strong> Returns all records from left table and matching from right</li>
            <li><strong>RIGHT JOIN:</strong> Returns all records from right table and matching from left</li>
            <li><strong>FULL JOIN:</strong> Returns all records when there's a match in either table</li>
        </ul>
        """,
        code_examples=json.dumps([
            {
                "title": "INNER JOIN example",
                "code": "SELECT students.first_name, courses.course_name FROM students INNER JOIN enrollments ON students.student_id = enrollments.student_id INNER JOIN courses ON enrollments.course_id = courses.course_id;",
                "explanation": "Shows which students are enrolled in which courses"
            }
        ]),
        order=1,
        estimated_time=30
    )
    db.session.add(lesson2_1)
    
    print("Learning content initialized successfully!")

def init_sample_databases_metadata():
    """Initialize sample database metadata"""
    
    # University Database
    university_db = SampleDatabase(
        name="university",
        display_name="University Management System",
        description="A database for managing students, courses, and enrollments",
        database_type="sqlite",
        schema_info=json.dumps({
            "students": ["student_id", "first_name", "last_name", "email", "enrollment_date", "major"],
            "courses": ["course_id", "course_code", "course_name", "credits", "department"],
            "enrollments": ["enrollment_id", "student_id", "course_id", "semester", "grade"]
        }),
        sample_queries=json.dumps([
            "SELECT * FROM students;",
            "SELECT * FROM courses WHERE department = 'Computer Science';",
            "SELECT s.first_name, s.last_name, c.course_name FROM students s JOIN enrollments e ON s.student_id = e.student_id JOIN courses c ON e.course_id = c.course_id;"
        ])
    )
    db.session.add(university_db)
    
    # Library Database
    library_db = SampleDatabase(
        name="library",
        display_name="Library Management System",
        description="A database for managing books, members, and loans",
        database_type="sqlite",
        schema_info=json.dumps({
            "books": ["book_id", "title", "author", "isbn", "publication_year", "category", "available_copies"],
            "members": ["member_id", "name", "email", "phone", "membership_date"],
            "loans": ["loan_id", "book_id", "member_id", "loan_date", "due_date", "return_date"]
        }),
        sample_queries=json.dumps([
            "SELECT * FROM books;",
            "SELECT * FROM loans WHERE return_date IS NULL;",
            "SELECT m.name, b.title FROM members m JOIN loans l ON m.member_id = l.member_id JOIN books b ON l.book_id = b.book_id WHERE l.return_date IS NULL;"
        ])
    )
    db.session.add(library_db)
    
    # E-commerce Database
    ecommerce_db = SampleDatabase(
        name="ecommerce",
        display_name="E-commerce Platform",
        description="A database for managing customers, products, and orders",
        database_type="sqlite",
        schema_info=json.dumps({
            "customers": ["customer_id", "name", "email", "city", "country"],
            "products": ["product_id", "product_name", "category", "price", "stock_quantity"],
            "orders": ["order_id", "customer_id", "order_date", "total_amount", "status"],
            "order_items": ["item_id", "order_id", "product_id", "quantity", "price"]
        }),
        sample_queries=json.dumps([
            "SELECT * FROM products;",
            "SELECT * FROM orders WHERE status = 'Delivered';",
            "SELECT c.name, SUM(o.total_amount) as total_spent FROM customers c JOIN orders o ON c.customer_id = o.customer_id GROUP BY c.customer_id;"
        ])
    )
    db.session.add(ecommerce_db)
    
    print("Sample database metadata initialized successfully!")

def init_achievements():
    """Initialize achievements"""
    
    achievements = [
        Achievement(
            name="First Query",
            description="Execute your first SQL query",
            icon="🎯",
            criteria=json.dumps({"query_count": 1}),
            points=10
        ),
        Achievement(
            name="Query Master",
            description="Execute 100 SQL queries",
            icon="🏆",
            criteria=json.dumps({"query_count": 100}),
            points=100
        ),
        Achievement(
            name="Module Complete",
            description="Complete your first module",
            icon="📚",
            criteria=json.dumps({"modules_completed": 1}),
            points=50
        ),
        Achievement(
            name="Perfect Score",
            description="Get 100% on an exercise",
            icon="⭐",
            criteria=json.dumps({"perfect_exercises": 1}),
            points=25
        ),
        Achievement(
            name="JOIN Expert",
            description="Successfully execute 10 JOIN queries",
            icon="🔗",
            criteria=json.dumps({"join_queries": 10}),
            points=75
        )
    ]
    
    for achievement in achievements:
        db.session.add(achievement)
    
    print("Achievements initialized successfully!")

def main():
    """Main initialization function"""
    app = create_app()
    
    with app.app_context():
        # Drop all tables and recreate
        print("Creating database tables...")
        db.drop_all()
        db.create_all()
        
        # Create sample databases
        print("Creating sample databases...")
        create_sample_databases()
        
        # Initialize learning content
        print("Initializing learning content...")
        init_learning_content()
        
        # Initialize sample database metadata
        print("Initializing sample database metadata...")
        init_sample_databases_metadata()
        
        # Initialize achievements
        print("Initializing achievements...")
        init_achievements()
        
        # Commit all changes
        db.session.commit()
        
        print("\n✅ Database initialization completed successfully!")
        print("You can now run the application with: python app.py")

if __name__ == '__main__':
    main()
