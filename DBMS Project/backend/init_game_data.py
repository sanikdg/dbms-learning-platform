"""Initialize game challenges and data"""
from app import create_app
from models import db, GameChallenge, Achievement
import json
from datetime import date

def create_game_challenges():
    """Create exciting game challenges"""
    
    challenges = [
        # SQL Quest - Story-based challenges
        {
            'title': '🏰 The Lost Student Records',
            'description': 'Help the university recover lost student records!',
            'game_type': 'sql_quest',
            'difficulty': 'easy',
            'story': '''The university's database administrator has accidentally deleted some records! 
            Your mission: Find all students who enrolled in 2023. The dean is counting on you!''',
            'database_name': 'university',
            'question': 'Retrieve all students who enrolled in the year 2023.',
            'expected_query': "SELECT * FROM students WHERE strftime('%Y', enrollment_date) = '2023'",
            'hints': json.dumps([
                "Use the strftime function to extract the year from enrollment_date",
                "The format for year is '%Y'",
                "Filter using WHERE clause"
            ]),
            'points': 100,
            'time_limit': 300,
            'order': 1
        },
        {
            'title': '📚 The Mystery of Missing Books',
            'description': 'A detective needs your SQL skills to solve a library mystery!',
            'game_type': 'detective',
            'difficulty': 'easy',
            'story': '''Detective Holmes needs your help! Several books have gone missing from the library.
            Find all books that have never been borrowed. These might be the missing ones!''',
            'database_name': 'library',
            'question': 'Find all books that have never been borrowed.',
            'expected_query': '''SELECT b.* FROM books b 
                               LEFT JOIN borrowings br ON b.book_id = br.book_id 
                               WHERE br.book_id IS NULL''',
            'hints': json.dumps([
                "Use a LEFT JOIN between books and borrowings",
                "Look for NULL values in the borrowings table",
                "Books never borrowed won't have matching records"
            ]),
            'points': 150,
            'time_limit': 400,
            'order': 2
        },
        {
            'title': '⚡ Speed Challenge: Top Students',
            'description': 'Quick! Find the top 5 students by GPA!',
            'game_type': 'speed_challenge',
            'difficulty': 'easy',
            'story': '''The scholarship committee needs the top 5 students ASAP! 
            You have 2 minutes to write the query. Can you do it?''',
            'database_name': 'university',
            'question': 'Find the top 5 students with the highest GPA.',
            'expected_query': 'SELECT * FROM students ORDER BY major DESC LIMIT 5',
            'hints': json.dumps([
                "Use ORDER BY to sort",
                "Use LIMIT to get only 5 results",
                "Sort in descending order (DESC)"
            ]),
            'points': 120,
            'time_limit': 120,
            'order': 3
        },
        {
            'title': '🎯 The Sales Champion',
            'description': 'Find the product that made the most sales!',
            'game_type': 'sql_quest',
            'difficulty': 'medium',
            'story': '''The CEO wants to know which product is the star performer!
            Calculate total sales for each product and find the champion.''',
            'database_name': 'ecommerce',
            'question': 'Find the product with the highest total sales amount.',
            'expected_query': '''SELECT p.product_name, SUM(oi.quantity * oi.price) as total_sales
                               FROM products p
                               JOIN order_items oi ON p.product_id = oi.product_id
                               GROUP BY p.product_id, p.product_name
                               ORDER BY total_sales DESC
                               LIMIT 1''',
            'hints': json.dumps([
                "Join products with order_items",
                "Calculate total: quantity * price",
                "Use SUM and GROUP BY",
                "Order by total_sales DESC and LIMIT 1"
            ]),
            'points': 200,
            'time_limit': 500,
            'order': 4
        },
        {
            'title': '🔍 Database Detective: The Overdue Books',
            'description': 'Solve the case of overdue library books!',
            'game_type': 'detective',
            'difficulty': 'medium',
            'story': '''The library is losing money on overdue books! 
            Your mission: Find all members who have books overdue by more than 30 days.
            The library director needs this information urgently!''',
            'database_name': 'library',
            'question': 'Find all members with books overdue by more than 30 days.',
            'expected_query': '''SELECT DISTINCT m.* FROM members m
                               JOIN borrowings b ON m.member_id = b.member_id
                               WHERE b.return_date IS NULL 
                               AND julianday('now') - julianday(b.borrow_date) > 30''',
            'hints': json.dumps([
                "Join members with borrowings",
                "Check for NULL return_date (not returned yet)",
                "Use julianday to calculate date difference",
                "Filter for difference > 30 days"
            ]),
            'points': 250,
            'time_limit': 600,
            'order': 5
        },
        {
            'title': '⚡ Lightning Round: Course Enrollment',
            'description': 'Super fast! Count students per course!',
            'game_type': 'speed_challenge',
            'difficulty': 'medium',
            'story': '''The registrar needs enrollment numbers NOW! 
            You have 90 seconds to count how many students are in each course!''',
            'database_name': 'university',
            'question': 'Count the number of students enrolled in each course.',
            'expected_query': '''SELECT c.course_name, COUNT(e.student_id) as student_count
                               FROM courses c
                               LEFT JOIN enrollments e ON c.course_id = e.course_id
                               GROUP BY c.course_id, c.course_name
                               ORDER BY student_count DESC''',
            'hints': json.dumps([
                "Join courses with enrollments",
                "Use COUNT to count students",
                "GROUP BY course",
                "Use LEFT JOIN to include courses with 0 students"
            ]),
            'points': 180,
            'time_limit': 90,
            'order': 6
        },
        {
            'title': '🏆 The Ultimate Challenge: Customer Insights',
            'description': 'Advanced analytics for the marketing team!',
            'game_type': 'sql_quest',
            'difficulty': 'hard',
            'story': '''The marketing team needs deep insights! 
            Find customers who have spent more than $1000 total and show their order count.
            This data will drive the next campaign!''',
            'database_name': 'ecommerce',
            'question': 'Find customers who spent more than $1000 total, with their order count.',
            'expected_query': '''SELECT c.customer_name, 
                               COUNT(DISTINCT o.order_id) as order_count,
                               SUM(oi.quantity * oi.price) as total_spent
                               FROM customers c
                               JOIN orders o ON c.customer_id = o.customer_id
                               JOIN order_items oi ON o.order_id = oi.order_id
                               GROUP BY c.customer_id, c.customer_name
                               HAVING total_spent > 1000
                               ORDER BY total_spent DESC''',
            'hints': json.dumps([
                "Join customers, orders, and order_items",
                "Use COUNT(DISTINCT order_id) for order count",
                "Calculate total: SUM(quantity * price)",
                "Use HAVING to filter after GROUP BY",
                "Filter for total_spent > 1000"
            ]),
            'points': 300,
            'time_limit': 800,
            'order': 7
        },
        {
            'title': '🎮 Battle Arena: Complex Join Challenge',
            'description': 'Master-level SQL battle!',
            'game_type': 'battle',
            'difficulty': 'expert',
            'story': '''Welcome to the SQL Battle Arena! 
            Only the best can solve this: Find all students who are enrolled in courses 
            taught by professors in the Computer Science department, 
            along with their course names and grades.''',
            'database_name': 'university',
            'question': 'Find students in CS department courses with course names and grades.',
            'expected_query': '''SELECT s.first_name, s.last_name, c.course_name, e.grade
                               FROM students s
                               JOIN enrollments e ON s.student_id = e.student_id
                               JOIN courses c ON e.course_id = c.course_id
                               WHERE c.course_code LIKE 'CS%'
                               ORDER BY s.last_name, c.course_name''',
            'hints': json.dumps([
                "Join students, enrollments, and courses",
                "Filter courses by department (course_code)",
                "Use LIKE 'CS%' for Computer Science courses",
                "Include student names, course name, and grade"
            ]),
            'points': 500,
            'time_limit': 1000,
            'order': 8
        }
    ]
    
    print("Creating game challenges...")
    for challenge_data in challenges:
        existing = GameChallenge.query.filter_by(title=challenge_data['title']).first()
        if not existing:
            challenge = GameChallenge(**challenge_data)
            db.session.add(challenge)
            print(f"  ✓ Created: {challenge_data['title']}")
        else:
            print(f"  - Skipped (exists): {challenge_data['title']}")
    
    db.session.commit()
    print(f"\n✅ Game challenges created successfully!")

def create_achievements():
    """Create additional game achievements"""
    
    achievements = [
        {
            'name': 'First Quest',
            'description': 'Complete your first SQL Quest challenge',
            'icon': '🎯',
            'criteria': json.dumps({'type': 'quest_completed', 'count': 1}),
            'points': 50
        },
        {
            'name': 'Detective Novice',
            'description': 'Solve your first detective mystery',
            'icon': '🔍',
            'criteria': json.dumps({'type': 'detective_completed', 'count': 1}),
            'points': 50
        },
        {
            'name': 'Speed Demon',
            'description': 'Complete a speed challenge under time limit',
            'icon': '⚡',
            'criteria': json.dumps({'type': 'speed_completed', 'count': 1}),
            'points': 75
        },
        {
            'name': 'Battle Warrior',
            'description': 'Win your first battle arena challenge',
            'icon': '⚔️',
            'criteria': json.dumps({'type': 'battle_completed', 'count': 1}),
            'points': 100
        },
        {
            'name': 'Perfect Score',
            'description': 'Complete a challenge with maximum points',
            'icon': '💯',
            'criteria': json.dumps({'type': 'perfect_score', 'count': 1}),
            'points': 150
        },
        {
            'name': 'Challenge Master',
            'description': 'Complete 10 challenges',
            'icon': '🏆',
            'criteria': json.dumps({'type': 'challenges_completed', 'count': 10}),
            'points': 200
        },
        {
            'name': 'SQL Speedster',
            'description': 'Complete 5 speed challenges',
            'icon': '🚀',
            'criteria': json.dumps({'type': 'speed_completed', 'count': 5}),
            'points': 250
        },
        {
            'name': 'Master Detective',
            'description': 'Solve 5 detective mysteries',
            'icon': '🕵️',
            'criteria': json.dumps({'type': 'detective_completed', 'count': 5}),
            'points': 250
        }
    ]
    
    print("\nCreating game achievements...")
    for ach_data in achievements:
        existing = Achievement.query.filter_by(name=ach_data['name']).first()
        if not existing:
            achievement = Achievement(**ach_data)
            db.session.add(achievement)
            print(f"  ✓ Created: {ach_data['name']}")
        else:
            print(f"  - Skipped (exists): {ach_data['name']}")
    
    db.session.commit()
    print(f"\n✅ Game achievements created successfully!")

def main():
    app = create_app()
    
    with app.app_context():
        create_game_challenges()
        create_achievements()
        
        print("\n" + "="*60)
        print("🎮 GAME MODULE INITIALIZED SUCCESSFULLY! 🎮")
        print("="*60)
        print("\nYou now have:")
        print("  • 8 exciting game challenges")
        print("  • 4 game types: Quest, Detective, Speed, Battle")
        print("  • 8 new achievements to unlock")
        print("  • Full leaderboard system")
        print("\nStart the server and begin playing!")
        print("="*60)

if __name__ == '__main__':
    main()
