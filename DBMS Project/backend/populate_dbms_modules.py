"""
Populate Database with Sample DBMS Educational Modules
Demonstrates complete module hierarchy: Module → Lesson → Exercise
"""
from app import create_app
from models import db, Module, Lesson, Exercise, User
import json

app = create_app()

with app.app_context():
    print("="*70)
    print("POPULATING DBMS EDUCATIONAL MODULES")
    print("="*70)
    
    # Find a teacher to assign modules to
    teacher = User.query.filter_by(role='teacher').first()
    if not teacher:
        print("\n❌ No teacher found! Please create a teacher account first.")
        exit(1)
    
    print(f"\n✓ Using teacher: {teacher.username} (ID: {teacher.id})")
    
    # Clear existing test module if it exists
    test_module = Module.query.filter_by(title='Test Module').first()
    if test_module:
        db.session.delete(test_module)
        db.session.commit()
        print("✓ Removed test module")
    
    modules_data = [
        {
            'title': 'Introduction to DBMS',
            'description': 'Understand the fundamentals of Database Management Systems, their components, and advantages over traditional file systems.',
            'level': 'beginner',
            'learning_path': 'fundamentals',
            'order': 1,
            'estimated_time': 90,
            'lessons': [
                {
                    'title': 'What is a Database?',
                    'content': '''<h2>Understanding Databases</h2>
<p>A <strong>database</strong> is an organized collection of structured data stored electronically in a computer system. It allows for efficient data storage, retrieval, and management.</p>

<h3>Key Concepts:</h3>
<ul>
    <li><strong>Data:</strong> Raw facts and figures</li>
    <li><strong>Information:</strong> Processed data that is meaningful</li>
    <li><strong>Database:</strong> Collection of related data</li>
    <li><strong>DBMS:</strong> Software to manage databases</li>
</ul>

<h3>Advantages of DBMS:</h3>
<ol>
    <li>Data Independence</li>
    <li>Reduced Data Redundancy</li>
    <li>Data Consistency</li>
    <li>Data Security</li>
    <li>Concurrent Access</li>
</ol>''',
                    'code_examples': json.dumps([
                        "-- Example: Creating a simple database\nCREATE DATABASE school_db;",
                        "-- Example: Using a database\nUSE school_db;"
                    ]),
                    'order': 1,
                    'estimated_time': 20,
                    'exercises': [
                        {
                            'title': 'Identify DBMS Advantages',
                            'description': 'Test your understanding of DBMS benefits',
                            'difficulty': 'easy',
                            'question': 'Which SQL command is used to create a new database?',
                            'expected_output': json.dumps({'answer': 'CREATE DATABASE'}),
                            'hints': json.dumps(['Think about the CREATE command', 'DATABASE is the keyword']),
                            'solution': 'CREATE DATABASE',
                            'points': 10
                        },
                        {
                            'title': 'DBMS Components',
                            'description': 'Identify the main components of a DBMS',
                            'difficulty': 'easy',
                            'question': 'What does DBMS stand for?',
                            'expected_output': json.dumps({'answer': 'Database Management System'}),
                            'hints': json.dumps(['Three words', 'Manages databases']),
                            'solution': 'DATABASE MANAGEMENT SYSTEM',
                            'points': 10
                        }
                    ]
                },
                {
                    'title': 'DBMS Architecture',
                    'content': '''<h2>Three-Level Architecture</h2>
<p>The ANSI-SPARC architecture defines three levels of data abstraction:</p>

<h3>1. External Level (View Level)</h3>
<p>User's view of the database. Different users see different views.</p>

<h3>2. Conceptual Level (Logical Level)</h3>
<p>Describes what data is stored and relationships between data.</p>

<h3>3. Internal Level (Physical Level)</h3>
<p>Describes how data is physically stored in storage devices.</p>

<h3>Data Independence:</h3>
<ul>
    <li><strong>Logical Independence:</strong> Change conceptual schema without affecting external schemas</li>
    <li><strong>Physical Independence:</strong> Change internal schema without affecting conceptual schema</li>
</ul>''',
                    'code_examples': json.dumps([
                        "-- External Level: User View\nCREATE VIEW student_view AS\nSELECT name, email FROM students;",
                        "-- Conceptual Level: Logical Structure\nCREATE TABLE students (\n    id INT PRIMARY KEY,\n    name VARCHAR(100),\n    email VARCHAR(100)\n);"
                    ]),
                    'order': 2,
                    'estimated_time': 25,
                    'exercises': [
                        {
                            'title': 'Architecture Levels',
                            'description': 'Understand the three-level architecture',
                            'difficulty': 'medium',
                            'question': 'Which level of DBMS architecture describes the physical storage?',
                            'expected_output': json.dumps({'answer': 'Internal Level'}),
                            'hints': json.dumps(['Lowest level', 'Deals with storage']),
                            'solution': 'INTERNAL LEVEL',
                            'points': 15
                        }
                    ]
                }
            ]
        },
        {
            'title': 'ER Modeling',
            'description': 'Learn Entity-Relationship modeling to design database schemas visually and conceptually.',
            'level': 'beginner',
            'learning_path': 'fundamentals',
            'order': 2,
            'estimated_time': 120,
            'lessons': [
                {
                    'title': 'Entities and Attributes',
                    'content': '''<h2>Entity-Relationship Model</h2>
<p>ER Model is a high-level conceptual data model that describes data as entities, attributes, and relationships.</p>

<h3>Entity:</h3>
<p>A thing or object in the real world that is distinguishable from other objects.</p>
<ul>
    <li><strong>Strong Entity:</strong> Has its own primary key</li>
    <li><strong>Weak Entity:</strong> Depends on another entity for identification</li>
</ul>

<h3>Attributes:</h3>
<ul>
    <li><strong>Simple:</strong> Cannot be divided (e.g., age)</li>
    <li><strong>Composite:</strong> Can be divided (e.g., name = first_name + last_name)</li>
    <li><strong>Derived:</strong> Calculated from other attributes (e.g., age from birth_date)</li>
    <li><strong>Multi-valued:</strong> Can have multiple values (e.g., phone_numbers)</li>
</ul>

<h3>Keys:</h3>
<ul>
    <li><strong>Primary Key:</strong> Uniquely identifies an entity</li>
    <li><strong>Foreign Key:</strong> References primary key of another entity</li>
    <li><strong>Candidate Key:</strong> Potential primary keys</li>
</ul>''',
                    'code_examples': json.dumps([
                        "-- Creating an entity (table) with attributes\nCREATE TABLE Student (\n    student_id INT PRIMARY KEY,\n    first_name VARCHAR(50),\n    last_name VARCHAR(50),\n    email VARCHAR(100) UNIQUE,\n    birth_date DATE\n);",
                        "-- Adding a foreign key relationship\nCREATE TABLE Enrollment (\n    enrollment_id INT PRIMARY KEY,\n    student_id INT,\n    course_id INT,\n    FOREIGN KEY (student_id) REFERENCES Student(student_id)\n);"
                    ]),
                    'order': 1,
                    'estimated_time': 30,
                    'exercises': [
                        {
                            'title': 'Identify Entity Types',
                            'description': 'Distinguish between strong and weak entities',
                            'difficulty': 'easy',
                            'question': 'What type of key uniquely identifies each record in a table?',
                            'expected_output': json.dumps({'answer': 'Primary Key'}),
                            'hints': json.dumps(['Unique identifier', 'Cannot be NULL']),
                            'solution': 'PRIMARY KEY',
                            'points': 10
                        },
                        {
                            'title': 'Foreign Key Concept',
                            'description': 'Understand foreign key relationships',
                            'difficulty': 'medium',
                            'question': 'What type of key is used to establish a relationship between two tables?',
                            'expected_output': json.dumps({'answer': 'Foreign Key'}),
                            'hints': json.dumps(['References another table', 'Creates relationships']),
                            'solution': 'FOREIGN KEY',
                            'points': 15
                        }
                    ]
                },
                {
                    'title': 'Relationships',
                    'content': '''<h2>Relationships in ER Model</h2>
<p>A relationship represents an association between two or more entities.</p>

<h3>Cardinality Ratios:</h3>
<ul>
    <li><strong>One-to-One (1:1):</strong> One entity instance relates to one instance of another entity</li>
    <li><strong>One-to-Many (1:N):</strong> One entity instance relates to many instances of another entity</li>
    <li><strong>Many-to-Many (M:N):</strong> Many instances relate to many instances</li>
</ul>

<h3>Participation Constraints:</h3>
<ul>
    <li><strong>Total Participation:</strong> Every entity must participate in the relationship</li>
    <li><strong>Partial Participation:</strong> Entity may or may not participate</li>
</ul>

<h3>Example: Library System</h3>
<p>Student <strong>borrows</strong> Book (Many-to-Many relationship)</p>''',
                    'code_examples': json.dumps([
                        "-- One-to-Many: Department to Employees\nCREATE TABLE Department (\n    dept_id INT PRIMARY KEY,\n    dept_name VARCHAR(100)\n);\n\nCREATE TABLE Employee (\n    emp_id INT PRIMARY KEY,\n    emp_name VARCHAR(100),\n    dept_id INT,\n    FOREIGN KEY (dept_id) REFERENCES Department(dept_id)\n);",
                        "-- Many-to-Many: Students and Courses\nCREATE TABLE Student_Course (\n    student_id INT,\n    course_id INT,\n    enrollment_date DATE,\n    PRIMARY KEY (student_id, course_id),\n    FOREIGN KEY (student_id) REFERENCES Student(student_id),\n    FOREIGN KEY (course_id) REFERENCES Course(course_id)\n);"
                    ]),
                    'order': 2,
                    'estimated_time': 35,
                    'exercises': [
                        {
                            'title': 'Identify Cardinality',
                            'description': 'Determine relationship cardinality',
                            'difficulty': 'medium',
                            'question': 'In a library system, one book can be borrowed by many students. What is this relationship called?',
                            'expected_output': json.dumps({'answer': 'One-to-Many'}),
                            'hints': json.dumps(['One book, multiple students', 'Think about the ratio']),
                            'solution': 'ONE-TO-MANY',
                            'points': 15
                        }
                    ]
                }
            ]
        },
        {
            'title': 'SQL Basics',
            'description': 'Master fundamental SQL commands for querying and manipulating data in relational databases.',
            'level': 'beginner',
            'learning_path': 'fundamentals',
            'order': 3,
            'estimated_time': 150,
            'lessons': [
                {
                    'title': 'SELECT Statement',
                    'content': '''<h2>The SELECT Statement</h2>
<p>The SELECT statement is used to query data from a database.</p>

<h3>Basic Syntax:</h3>
<pre>SELECT column1, column2, ...
FROM table_name
WHERE condition
ORDER BY column ASC|DESC;</pre>

<h3>Key Clauses:</h3>
<ul>
    <li><strong>SELECT:</strong> Specifies columns to retrieve</li>
    <li><strong>FROM:</strong> Specifies the table</li>
    <li><strong>WHERE:</strong> Filters rows based on conditions</li>
    <li><strong>ORDER BY:</strong> Sorts the result set</li>
    <li><strong>LIMIT:</strong> Limits number of rows returned</li>
</ul>

<h3>Operators:</h3>
<ul>
    <li>Comparison: =, !=, <, >, <=, >=</li>
    <li>Logical: AND, OR, NOT</li>
    <li>Pattern Matching: LIKE, IN, BETWEEN</li>
</ul>''',
                    'code_examples': json.dumps([
                        "-- Select all columns\nSELECT * FROM students;",
                        "-- Select specific columns\nSELECT name, email FROM students;",
                        "-- With WHERE clause\nSELECT * FROM students WHERE age > 18;",
                        "-- With ORDER BY\nSELECT name, age FROM students ORDER BY age DESC;",
                        "-- Pattern matching\nSELECT * FROM students WHERE name LIKE 'A%';"
                    ]),
                    'order': 1,
                    'estimated_time': 40,
                    'exercises': [
                        {
                            'title': 'Basic SELECT Query',
                            'description': 'Write a query to select all data',
                            'difficulty': 'easy',
                            'question': 'Write a SQL query to select all columns from a table named "users"',
                            'expected_output': json.dumps({'query': 'SELECT * FROM users'}),
                            'hints': json.dumps(['Use SELECT *', 'FROM users']),
                            'solution': 'SELECT * FROM USERS',
                            'points': 10
                        },
                        {
                            'title': 'WHERE Clause',
                            'description': 'Filter data using WHERE clause',
                            'difficulty': 'easy',
                            'question': 'Which SQL clause is used to filter records?',
                            'expected_output': json.dumps({'answer': 'WHERE'}),
                            'hints': json.dumps(['Filters rows', 'Comes after FROM']),
                            'solution': 'WHERE',
                            'points': 10
                        }
                    ]
                }
            ]
        },
        {
            'title': 'Normalization',
            'description': 'Learn database normalization techniques to eliminate redundancy and ensure data integrity.',
            'level': 'intermediate',
            'learning_path': 'fundamentals',
            'order': 4,
            'estimated_time': 180,
            'lessons': [
                {
                    'title': 'Normal Forms',
                    'content': '''<h2>Database Normalization</h2>
<p>Normalization is the process of organizing data to reduce redundancy and improve data integrity.</p>

<h3>First Normal Form (1NF):</h3>
<ul>
    <li>Each column contains atomic (indivisible) values</li>
    <li>Each column contains values of a single type</li>
    <li>Each column has a unique name</li>
    <li>Order doesn't matter</li>
</ul>

<h3>Second Normal Form (2NF):</h3>
<ul>
    <li>Must be in 1NF</li>
    <li>No partial dependencies (non-key attributes depend on entire primary key)</li>
</ul>

<h3>Third Normal Form (3NF):</h3>
<ul>
    <li>Must be in 2NF</li>
    <li>No transitive dependencies (non-key attributes depend only on primary key)</li>
</ul>

<h3>Benefits:</h3>
<ul>
    <li>Eliminates data redundancy</li>
    <li>Ensures data consistency</li>
    <li>Improves data integrity</li>
    <li>Simplifies queries</li>
</ul>''',
                    'code_examples': json.dumps([
                        "-- Unnormalized (violates 1NF)\n-- Student(id, name, courses)\n-- courses = 'Math, Physics, Chemistry'",
                        "-- 1NF: Atomic values\nCREATE TABLE Student (\n    student_id INT PRIMARY KEY,\n    student_name VARCHAR(100)\n);\n\nCREATE TABLE StudentCourse (\n    student_id INT,\n    course_name VARCHAR(100),\n    PRIMARY KEY (student_id, course_name)\n);",
                        "-- 3NF: Remove transitive dependencies\nCREATE TABLE Student (\n    student_id INT PRIMARY KEY,\n    student_name VARCHAR(100),\n    dept_id INT\n);\n\nCREATE TABLE Department (\n    dept_id INT PRIMARY KEY,\n    dept_name VARCHAR(100),\n    dept_location VARCHAR(100)\n);"
                    ]),
                    'order': 1,
                    'estimated_time': 50,
                    'exercises': [
                        {
                            'title': 'Identify Normal Form',
                            'description': 'Determine which normal form a table satisfies',
                            'difficulty': 'medium',
                            'question': 'What is the first requirement for a table to be in First Normal Form?',
                            'expected_output': json.dumps({'answer': 'Atomic values'}),
                            'hints': json.dumps(['Indivisible values', 'No repeating groups']),
                            'solution': 'ATOMIC VALUES',
                            'points': 15
                        }
                    ]
                }
            ]
        },
        {
            'title': 'SQL Joins',
            'description': 'Master different types of SQL joins to combine data from multiple tables effectively.',
            'level': 'intermediate',
            'learning_path': 'advanced',
            'order': 5,
            'estimated_time': 120,
            'lessons': [
                {
                    'title': 'Types of Joins',
                    'content': '''<h2>SQL Joins</h2>
<p>Joins are used to combine rows from two or more tables based on a related column.</p>

<h3>INNER JOIN:</h3>
<p>Returns records that have matching values in both tables.</p>

<h3>LEFT JOIN (LEFT OUTER JOIN):</h3>
<p>Returns all records from the left table and matched records from the right table.</p>

<h3>RIGHT JOIN (RIGHT OUTER JOIN):</h3>
<p>Returns all records from the right table and matched records from the left table.</p>

<h3>FULL JOIN (FULL OUTER JOIN):</h3>
<p>Returns all records when there is a match in either table.</p>

<h3>CROSS JOIN:</h3>
<p>Returns the Cartesian product of both tables.</p>''',
                    'code_examples': json.dumps([
                        "-- INNER JOIN\nSELECT students.name, courses.course_name\nFROM students\nINNER JOIN enrollments ON students.id = enrollments.student_id\nINNER JOIN courses ON enrollments.course_id = courses.id;",
                        "-- LEFT JOIN\nSELECT students.name, enrollments.course_id\nFROM students\nLEFT JOIN enrollments ON students.id = enrollments.student_id;",
                        "-- Multiple Joins\nSELECT s.name, c.course_name, e.grade\nFROM students s\nJOIN enrollments e ON s.id = e.student_id\nJOIN courses c ON e.course_id = c.id\nWHERE e.grade >= 'B';"
                    ]),
                    'order': 1,
                    'estimated_time': 45,
                    'exercises': [
                        {
                            'title': 'INNER JOIN Concept',
                            'description': 'Understand INNER JOIN behavior',
                            'difficulty': 'medium',
                            'question': 'Which type of JOIN returns only matching records from both tables?',
                            'expected_output': json.dumps({'answer': 'INNER JOIN'}),
                            'hints': json.dumps(['Only matching records', 'Most common join']),
                            'solution': 'INNER JOIN',
                            'points': 15
                        }
                    ]
                }
            ]
        },
        {
            'title': 'Transactions and ACID',
            'description': 'Understand database transactions and ACID properties for maintaining data consistency.',
            'level': 'advanced',
            'learning_path': 'advanced',
            'order': 6,
            'estimated_time': 90,
            'lessons': [
                {
                    'title': 'ACID Properties',
                    'content': '''<h2>Database Transactions</h2>
<p>A transaction is a sequence of database operations that are treated as a single unit of work.</p>

<h3>ACID Properties:</h3>

<h4>Atomicity:</h4>
<p>All operations in a transaction succeed or all fail. No partial completion.</p>

<h4>Consistency:</h4>
<p>Transaction brings database from one valid state to another valid state.</p>

<h4>Isolation:</h4>
<p>Concurrent transactions execute independently without interference.</p>

<h4>Durability:</h4>
<p>Once committed, changes are permanent even in case of system failure.</p>

<h3>Transaction Commands:</h3>
<ul>
    <li><strong>BEGIN/START TRANSACTION:</strong> Start a transaction</li>
    <li><strong>COMMIT:</strong> Save all changes permanently</li>
    <li><strong>ROLLBACK:</strong> Undo all changes in the transaction</li>
    <li><strong>SAVEPOINT:</strong> Set a point to rollback to</li>
</ul>''',
                    'code_examples': json.dumps([
                        "-- Transaction Example\nSTART TRANSACTION;\n\nUPDATE accounts SET balance = balance - 100 WHERE account_id = 1;\nUPDATE accounts SET balance = balance + 100 WHERE account_id = 2;\n\nCOMMIT;",
                        "-- Rollback Example\nSTART TRANSACTION;\n\nDELETE FROM orders WHERE order_id = 123;\n\n-- Oops, wrong order!\nROLLBACK;",
                        "-- Savepoint Example\nSTART TRANSACTION;\n\nINSERT INTO logs VALUES (1, 'Action 1');\nSAVEPOINT sp1;\n\nINSERT INTO logs VALUES (2, 'Action 2');\n\nROLLBACK TO sp1;\nCOMMIT;"
                    ]),
                    'order': 1,
                    'estimated_time': 40,
                    'exercises': [
                        {
                            'title': 'ACID Properties',
                            'description': 'Understand ACID properties',
                            'difficulty': 'hard',
                            'question': 'Which ACID property ensures that a transaction is either fully completed or fully rolled back?',
                            'expected_output': json.dumps({'answer': 'Atomicity'}),
                            'hints': json.dumps(['All or nothing', 'First letter of ACID']),
                            'solution': 'ATOMICITY',
                            'points': 20
                        },
                        {
                            'title': 'Transaction Commands',
                            'description': 'Know transaction control commands',
                            'difficulty': 'medium',
                            'question': 'Which SQL command is used to permanently save changes made in a transaction?',
                            'expected_output': json.dumps({'answer': 'COMMIT'}),
                            'hints': json.dumps(['Makes changes permanent', 'Opposite of ROLLBACK']),
                            'solution': 'COMMIT',
                            'points': 15
                        }
                    ]
                }
            ]
        }
    ]
    
    print(f"\n{'='*70}")
    print("CREATING MODULES")
    print(f"{'='*70}\n")
    
    for module_data in modules_data:
        # Check if module already exists
        existing_module = Module.query.filter_by(
            title=module_data['title'],
            teacher_id=teacher.id
        ).first()
        
        if existing_module:
            print(f"⚠️  Module '{module_data['title']}' already exists. Skipping...")
            continue
        
        # Create module
        module = Module(
            title=module_data['title'],
            description=module_data['description'],
            level=module_data['level'],
            learning_path=module_data['learning_path'],
            order=module_data['order'],
            estimated_time=module_data['estimated_time'],
            is_published=True,  # Publish all sample modules
            teacher_id=teacher.id
        )
        db.session.add(module)
        db.session.flush()  # Get module ID
        
        print(f"✓ Created Module: {module.title}")
        
        # Create lessons
        for lesson_data in module_data['lessons']:
            lesson = Lesson(
                module_id=module.id,
                title=lesson_data['title'],
                content=lesson_data['content'],
                code_examples=lesson_data['code_examples'],
                order=lesson_data['order'],
                estimated_time=lesson_data['estimated_time']
            )
            db.session.add(lesson)
            db.session.flush()  # Get lesson ID
            
            print(f"  ✓ Created Lesson: {lesson.title}")
            
            # Create exercises
            for exercise_data in lesson_data['exercises']:
                exercise = Exercise(
                    lesson_id=lesson.id,
                    title=exercise_data['title'],
                    description=exercise_data['description'],
                    difficulty=exercise_data['difficulty'],
                    question=exercise_data['question'],
                    expected_output=exercise_data['expected_output'],
                    hints=exercise_data['hints'],
                    solution=exercise_data['solution'],
                    points=exercise_data['points']
                )
                db.session.add(exercise)
                
                print(f"    ✓ Created Exercise: {exercise.title}")
    
    db.session.commit()
    
    print(f"\n{'='*70}")
    print("✅ DBMS MODULES POPULATED SUCCESSFULLY")
    print(f"{'='*70}\n")
    
    # Summary
    total_modules = Module.query.filter_by(teacher_id=teacher.id).count()
    total_lessons = db.session.query(Lesson).join(Module).filter(Module.teacher_id == teacher.id).count()
    total_exercises = db.session.query(Exercise).join(Lesson).join(Module).filter(Module.teacher_id == teacher.id).count()
    
    print("Summary:")
    print(f"  • Total Modules: {total_modules}")
    print(f"  • Total Lessons: {total_lessons}")
    print(f"  • Total Exercises: {total_exercises}")
    print(f"\nAll modules are published and ready for students!")
