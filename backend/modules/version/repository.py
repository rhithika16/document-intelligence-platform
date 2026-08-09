from database.connection import get_db_connection


def get_document_group_by_name(document_name):
    """
    Finds an existing document group using the logical document name.
    """

    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    query = """
        SELECT *
        FROM document_groups
        WHERE group_name = %s
        LIMIT 1
    """

    cursor.execute(query, (document_name,))
    result = cursor.fetchone()

    cursor.close()
    connection.close()

    return result

def find_document_group(document_name):

    connection = get_db_connection()

    cursor = connection.cursor(
        dictionary=True
    )

    query = """
    SELECT
        id,
        group_name
    FROM document_groups
    WHERE group_name = %s
    LIMIT 1
    """

    cursor.execute(
        query,
        (document_name,)
    )

    result = cursor.fetchone()

    cursor.close()
    connection.close()

    return result



def create_document_group(group_name):

    connection = get_db_connection()

    cursor = connection.cursor()

    query = """
    INSERT INTO document_groups
    (
        group_name
    )
    VALUES
    (
        %s
    )
    """

    cursor.execute(
        query,
        (group_name,)
    )

    connection.commit()

    group_id = cursor.lastrowid

    cursor.close()
    connection.close()

    return group_id

def find_document_group(group_name):

    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    query = """
    SELECT id
    FROM document_groups
    WHERE LOWER(TRIM(group_name)) = LOWER(TRIM(%s))
    ORDER BY id
    LIMIT 1
    """

    cursor.execute(query, (group_name,))
    result = cursor.fetchone()

    cursor.close()
    connection.close()

    if result:
        return result["id"]

    return None

def get_next_version_number(
    document_group_id
):

    connection = get_db_connection()

    cursor = connection.cursor(
        dictionary=True
    )

    query = """
    SELECT
        MAX(version_number) AS latest_version
    FROM documents
    WHERE document_group_id = %s
    """

    cursor.execute(
        query,
        (document_group_id,)
    )

    result = cursor.fetchone()

    cursor.close()
    connection.close()

    if result["latest_version"] is None:

        return 1

    return result["latest_version"] + 1



def mark_previous_versions_not_latest(document_group_id):
    """
    Marks all existing versions of a document as not latest.
    """

    connection = get_db_connection()
    cursor = connection.cursor()

    query = """
        UPDATE documents
        SET is_latest = FALSE
        WHERE document_group_id = %s
    """

    cursor.execute(query, (document_group_id,))
    connection.commit()

    cursor.close()
    connection.close()

def get_document_groups():
    """
    Returns all document groups with their latest version
    and total number of versions.
    """

    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    query = """
    SELECT
        dg.id AS document_group_id,
        dg.group_name,
        COUNT(d.id) AS version_count,
        MAX(d.version_number) AS latest_version
    FROM document_groups dg
    LEFT JOIN documents d
        ON dg.id = d.document_group_id
    GROUP BY dg.id, dg.group_name
    ORDER BY dg.id DESC
    """

    cursor.execute(query)
    results = cursor.fetchall()

    cursor.close()
    connection.close()

    return results
def get_all_document_groups():

    connection = get_db_connection()

    cursor = connection.cursor(
        dictionary=True
    )

    query = """
    SELECT
        id,
        group_name
    FROM document_groups
    ORDER BY id DESC
    """

    cursor.execute(query)

    results = cursor.fetchall()

    cursor.close()
    connection.close()

    return results


def get_versions_by_group(
    document_group_id
):

    connection = get_db_connection()

    cursor = connection.cursor(
        dictionary=True
    )

    query = """
    SELECT
        id,
        file_name,
        document_name,
        file_type,
        file_size,
        upload_time,
        status,
        version_number,
        is_latest,
        cloud_path
    FROM documents
    WHERE document_group_id = %s
    ORDER BY version_number ASC
    """

    cursor.execute(
        query,
        (document_group_id,)
    )

    results = cursor.fetchall()

    cursor.close()
    connection.close()

    return results