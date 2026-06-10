"""
check_tables.py - Verify database tables, triggers, and RLS policies

Week 9 tutorial compliant script.
Queries the database to verify that all required objects have been created.

Usage:
    python check_tables.py

Expected output:
    Table found: public.profiles
    Table found: public.assessments
    Trigger found: on_auth_user_created on auth.users
    RLS Policy found: Users can view own assessments
    RLS Policy found: Users can insert own assessments
    RLS Policy found: Users can update own assessments
"""

import os
import psycopg2
from dotenv import load_dotenv
from schemas import get_tables, get_triggers, get_policies

# Load environment variables
load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")


def check_tables():
    """
    Verify that all required database objects exist.
    
    Checks for:
    1. profiles table in public schema
    2. assessments table in public schema
    3. on_auth_user_created trigger on auth.users
    4. RLS policies on assessments table
    """
    conn = None
    try:
        conn = psycopg2.connect(DATABASE_URL)
        
        # ─────────────────────────────────────────────────────
        # Check tables
        # ─────────────────────────────────────────────────────
        tables = get_tables(conn)
        table_names = [f"{t['table_schema']}.{t['table_name']}" for t in tables]
        
        required_tables = ["public.profiles", "public.assessments"]
        for table in required_tables:
            if table in table_names:
                print(f"Table found: {table}")
            else:
                print(f"Table MISSING: {table}")
        
        # ─────────────────────────────────────────────────────
        # Check triggers
        # ─────────────────────────────────────────────────────
        triggers = get_triggers(conn)
        trigger_found = False
        for trigger in triggers:
            if trigger["trigger_name"] == "on_auth_user_created":
                print(f"Trigger found: {trigger['trigger_name']} on {trigger['event_object_table']}")
                trigger_found = True
        
        if not trigger_found:
            print("Trigger MISSING: on_auth_user_created")
        
        # ─────────────────────────────────────────────────────
        # Check RLS policies
        # ─────────────────────────────────────────────────────
        policies = get_policies(conn)
        
        required_policies = [
            "Users can view own assessments",
            "Users can insert own assessments",
            "Users can update own assessments",
        ]
        
        policy_names = [p["policyname"] for p in policies]
        
        for policy in required_policies:
            if policy in policy_names:
                print(f"RLS Policy found: {policy}")
            else:
                print(f"RLS Policy MISSING: {policy}")
        
        conn.close()
        
    except psycopg2.OperationalError as e:
        print(f"Database connection failed: {e}")
    except Exception as e:
        print(f"An error occurred: {e}")
    finally:
        if conn:
            conn.close()


if __name__ == "__main__":
    check_tables()