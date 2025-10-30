"""
Add missing columns to the modules table in instance database
"""
import sqlite3

db_path = 'instance/dbms_platform.db'

conn = sqlite3.connect(db_path)
cursor = conn.cursor()

print("Current modules table schema:")
cursor.execute("PRAGMA table_info(modules)")
existing_columns = {row[1]: row[2] for row in cursor.fetchall()}
for name, type_ in existing_columns.items():
    print(f"  {name}: {type_}")

# Columns to add
columns_to_add = {
    'learning_path': 'VARCHAR(50)',
    'estimated_time': 'INTEGER',
    'is_published': 'BOOLEAN DEFAULT 0',
    'teacher_id': 'INTEGER'
}

print("\nAdding missing columns...")
for column_name, column_type in columns_to_add.items():
    if column_name not in existing_columns:
        try:
            sql = f"ALTER TABLE modules ADD COLUMN {column_name} {column_type}"
            print(f"  Adding: {column_name} ({column_type})")
            cursor.execute(sql)
            conn.commit()
            print(f"  ✅ Added {column_name}")
        except sqlite3.OperationalError as e:
            print(f"  ❌ Error adding {column_name}: {e}")
    else:
        print(f"  ✓ {column_name} already exists")

print("\nUpdated modules table schema:")
cursor.execute("PRAGMA table_info(modules)")
for row in cursor.fetchall():
    print(f"  {row[1]}: {row[2]}")

# Set default values for existing modules
print("\nSetting default values for existing modules...")
cursor.execute("UPDATE modules SET is_published = 1 WHERE is_published IS NULL")
cursor.execute("UPDATE modules SET learning_path = 'fundamentals' WHERE learning_path IS NULL")
cursor.execute("UPDATE modules SET estimated_time = 60 WHERE estimated_time IS NULL")
conn.commit()
print("✅ Default values set")

conn.close()
print("\n✅ Migration completed successfully!")
