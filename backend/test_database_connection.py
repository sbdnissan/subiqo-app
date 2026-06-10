"""
test_database_connection.py - Test database connectivity

Week 9 tutorial compliant script.
Tests that the application can connect to the Supabase PostgreSQL database.

Usage:
    python test_database_connection.py

Expected output:
    Database connection successful
"""

import os
import psycopg2
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")


def test_connection():
    """
    Test the database connection.
    
    Attempts to connect to the Supabase PostgreSQL database using
    the DATABASE_URL from environment variables.
    
    Prints "Database connection successful" on success.
    Prints error details on failure.
    """
    conn = None
    try:
        conn = psycopg2.connect(DATABASE_URL)
        cursor = conn.cursor()
        cursor.execute("SELECT 1;")
        result = cursor.fetchone()
        cursor.close()
        
        if result and result[0] == 1:
            print("Database connection successful")
        else:
            print("Database connection failed: unexpected result")
            
    except psycopg2.OperationalError as e:
        print(f"Database connection failed: {e}")
    except Exception as e:
        print(f"An error occurred: {e}")
    finally:
        if conn:
            conn.close()


if __name__ == "__main__":
    test_connection()