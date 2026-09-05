from database.connection import get_db_connection


def create_document_group(group_name):
    connection = get_db_connection()
    cursor = connection.cursor()

    query = "INSERT INTO document_groups (group_name) VALUES (%s)"
    cursor.execute(query, (group_name,))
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
    return result["id"] if result else None


def get_next_version_number(document_group_id):
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    query = """
    SELECT MAX(version_number) AS latest_version
    FROM documents
    WHERE document_group_id = %s
    """
    cursor.execute(query, (document_group_id,))
    result = cursor.fetchone()

    cursor.close()
    connection.close()

    if result and result["latest_version"] is not None:
        return result["latest_version"] + 1
    return 1


def mark_previous_versions_not_latest(document_group_id):
    connection = get_db_connection()
    cursor = connection.cursor()

    query = "UPDATE documents SET is_latest = FALSE WHERE document_group_id = %s"
    cursor.execute(query, (document_group_id,))
    connection.commit()

    cursor.close()
    connection.close()


def get_document_groups():
    """
    Returns all document groups with full version history from MySQL using LEFT JOIN.
    """
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    query = """
    SELECT
        d.id AS version_id,
        d.document_group_id,
        COALESCE(dg.group_name, d.document_name, 'General Document') AS group_name,
        d.file_name,
        d.document_name,
        d.file_type,
        d.file_size,
        d.upload_time,
        d.status,
        d.version_number,
        d.is_latest,
        d.has_images,
        d.image_count,
        d.word_count
    FROM documents d
    LEFT JOIN document_groups dg ON d.document_group_id = dg.id
    ORDER BY d.document_group_id DESC, d.version_number DESC
    """
    cursor.execute(query)
    rows = cursor.fetchall()
    cursor.close()
    connection.close()

    groups = {}
    for r in rows:
        gid = r["document_group_id"] or r["version_id"]
        if gid not in groups:
            groups[gid] = {
                "document_group_id": gid,
                "group_name": r["group_name"],
                "latest_version": r["version_number"],
                "versions": []
            }
        groups[gid]["versions"].append(r)

    return list(groups.values())


get_document_groups_with_versions = get_document_groups


def get_version_by_id(version_id):
    """
    Fetches a specific version record safely using LEFT JOIN.
    """
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    query = """
    SELECT
        d.id AS version_id,
        d.document_group_id,
        COALESCE(dg.group_name, d.document_name, 'General Document') AS group_name,
        d.file_name,
        d.document_name,
        d.version_number,
        d.extracted_text,
        d.has_images,
        d.image_count,
        d.word_count,
        d.is_latest,
        d.upload_time
    FROM documents d
    LEFT JOIN document_groups dg ON d.document_group_id = dg.id
    WHERE d.id = %s
    LIMIT 1
    """
    cursor.execute(query, (version_id,))
    result = cursor.fetchone()

    cursor.close()
    connection.close()
    return result


def get_all_versions_of_group(document_group_id):
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    query = """
    SELECT
        d.id AS version_id,
        d.document_group_id,
        COALESCE(dg.group_name, d.document_name, 'General Document') AS group_name,
        d.file_name,
        d.document_name,
        d.version_number,
        d.extracted_text,
        d.has_images,
        d.image_count,
        d.word_count,
        d.is_latest,
        d.upload_time
    FROM documents d
    LEFT JOIN document_groups dg ON d.document_group_id = dg.id
    WHERE d.document_group_id = %s
    ORDER BY d.version_number ASC
    """
    cursor.execute(query, (document_group_id,))
    results = cursor.fetchall()

    cursor.close()
    connection.close()
    return results


get_versions_by_group = get_all_versions_of_group