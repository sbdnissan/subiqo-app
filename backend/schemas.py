"""
schemas.py - Database schema helper functions

Provides utility functions to query database metadata:
- List existing tables in the public schema
- List existing triggers
- List existing RLS policies

Used by check_tables.py to verify database setup.
"""

import psycopg2
import psycopg2.extras


def get_tables(conn):
    """
    Query all tables in the public schema.
    
    Args:
        conn: Active psycopg2 connection
        
    Returns:
        list: List of tuples (table_schema, table_name) for public tables
    """
    cursor = conn.cursor(cursor_factory=psycopg2.extras.DictCursor)
    cursor.execute("""
        SELECT table_schema, table_name
        FROM information_schema.tables
        WHERE table_schema = 'public'
        ORDER BY table_name;
    """)
    tables = cursor.fetchall()
    cursor.close()
    return tables


def get_triggers(conn):
    """
    Query all triggers in the public and auth schemas.
    
    Args:
        conn: Active psycopg2 connection
        
    Returns:
        list: List of tuples (trigger_schema, trigger_name, event_object_table)
    """
    cursor = conn.cursor(cursor_factory=psycopg2.extras.DictCursor)
    cursor.execute("""
        SELECT trigger_schema, trigger_name, event_object_table
        FROM information_schema.triggers
        WHERE trigger_schema IN ('public', 'auth')
        ORDER BY trigger_name;
    """)
    triggers = cursor.fetchall()
    cursor.close()
    return triggers


def get_policies(conn):
    """
    Query all RLS policies on the assessments table.
    
    Args:
        conn: Active psycopg2 connection
        
    Returns:
        list: List of tuples (schemaname, tablename, policyname, permissive, roles, cmd, qual)
    """
    cursor = conn.cursor(cursor_factory=psycopg2.extras.DictCursor)
    cursor.execute("""
        SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual
        FROM pg_policies
        WHERE tablename = 'assessments'
        ORDER BY policyname;
    """)
    policies = cursor.fetchall()
    cursor.close()
    return policies