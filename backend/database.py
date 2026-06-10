"""
database.py - Database connection and initialization for Subiqo

This module handles:
- Connecting to Supabase PostgreSQL using psycopg2
- Automatically creating all required tables, triggers, and RLS policies
- Used by main.py on startup via the FastAPI lifespan pattern

When run directly (python database.py), it initializes the database
and prints confirmation messages.
"""

import os
import psycopg2
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Database connection parameters from environment
DATABASE_URL = os.getenv("DATABASE_URL")
DATABASE_PWD = os.getenv("DATABASE_PWD")


def get_connection():
    """
    Create and return a new psycopg2 connection to the Supabase PostgreSQL database.
    
    Returns:
        psycopg2.connection: Active database connection
        
    Raises:
        psycopg2.OperationalError: If connection fails
    """
    conn = psycopg2.connect(DATABASE_URL)
    return conn


def init_db():
    """
    Initialize the database by executing all SQL scripts in order.
    
    This function:
    1. Creates the profiles table
    2. Creates the assessments table
    3. Creates the profile trigger function
    4. Creates the trigger on auth.users
    5. Enables RLS and creates policies on assessments
    
    Each SQL file is read from the sql/ directory and executed.
    Uses IF NOT EXISTS / CREATE OR REPLACE for idempotency.
    
    Raises:
        Exception: If any SQL script fails to execute
    """
    # Get the directory containing this file
    base_dir = os.path.dirname(os.path.abspath(__file__))
    sql_dir = os.path.join(base_dir, "sql")
    
    # SQL scripts to execute in order
    sql_files = [
        "create_profiles_table.sql",
        "create_assessments_table.sql",
        "create_profile_trigger_function.sql",
        "create_profile_trigger.sql",
        "create_rls_policies.sql",
    ]
    
    conn = None
    try:
        conn = get_connection()
        conn.autocommit = True
        cursor = conn.cursor()
        
        for sql_file in sql_files:
            sql_path = os.path.join(sql_dir, sql_file)
            with open(sql_path, "r") as f:
                sql_content = f.read()
            
            # Skip empty files
            if not sql_content.strip():
                continue
            
            try:
                cursor.execute(sql_content)
                print(f"Executed: {sql_file}")
            except psycopg2.errors.DuplicateObject:
                # Trigger or policy already exists - safe to skip
                print(f"Skipped (already exists): {sql_file}")
            except psycopg2.errors.DuplicateTable:
                # Table already exists - safe to skip
                print(f"Skipped (table already exists): {sql_file}")
        
        cursor.close()
        print("\nDatabase initialization completed successfully")
        
    except Exception as e:
        print(f"Database initialization error: {e}")
        raise
    finally:
        if conn:
            conn.close()


# When run directly, initialize the database
if __name__ == "__main__":
    init_db()