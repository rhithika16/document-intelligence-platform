from database.connection import get_db_connection


def create_user(name: str, email: str, password_hash: str, role: str = "Admin"):
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    query = """
    INSERT INTO users (name, email, password_hash, role)
    VALUES (%s, %s, %s, %s)
    """
    cursor.execute(query, (name, email.strip().lower(), password_hash, role))
    connection.commit()
    user_id = cursor.lastrowid

    cursor.close()
    connection.close()
    return user_id


def get_user_by_email(email: str):
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    query = """
    SELECT id, name, email, password_hash, role, created_at
    FROM users
    WHERE email = %s
    LIMIT 1
    """
    cursor.execute(query, (email.strip().lower(),))
    user = cursor.fetchone()

    cursor.close()
    connection.close()
    return user


def get_user_by_id(user_id: int):
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    query = """
    SELECT id, name, email, password_hash, role, created_at
    FROM users
    WHERE id = %s
    LIMIT 1
    """
    cursor.execute(query, (user_id,))
    user = cursor.fetchone()

    cursor.close()
    connection.close()
    return user


def update_user_profile(user_id: int, name: str, role: str) -> bool:
    """Updates name and role for the user."""
    connection = get_db_connection()
    cursor = connection.cursor()

    query = """
    UPDATE users 
    SET name = %s, role = %s 
    WHERE id = %s
    """
    cursor.execute(query, (name.strip(), role.strip(), user_id))
    connection.commit()
    updated = cursor.rowcount > 0

    cursor.close()
    connection.close()
    return updated


def update_user_password(email: str, new_password_hash: str) -> bool:
    """Updates password hash for the specified email."""
    connection = get_db_connection()
    cursor = connection.cursor()

    query = """
    UPDATE users 
    SET password_hash = %s 
    WHERE email = %s
    """
    cursor.execute(query, (new_password_hash, email.strip().lower()))
    connection.commit()
    updated = cursor.rowcount > 0

    cursor.close()
    connection.close()
    return updated