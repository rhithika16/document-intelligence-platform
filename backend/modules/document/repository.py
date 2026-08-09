from database.connection import get_db_connection


def save_document_metadata(
    file_name,
    document_name,
    file_type,
    file_size,
    cloud_path,
    document_group_id,
    version_number,
    is_latest=True
):

    connection = get_db_connection()

    cursor = connection.cursor()

    # -----------------------------------------
    # Make previous versions non-latest
    # -----------------------------------------

    update_query = """
    UPDATE documents
    SET is_latest = FALSE
    WHERE document_group_id = %s
    """

    cursor.execute(
        update_query,
        (document_group_id,)
    )

    # -----------------------------------------
    # Insert new document version
    # -----------------------------------------

    insert_query = """
    INSERT INTO documents
    (
        file_name,
        document_name,
        file_type,
        file_size,
        cloud_path,
        document_group_id,
        version_number,
        is_latest
    )
    VALUES
    (
        %s,
        %s,
        %s,
        %s,
        %s,
        %s,
        %s,
        %s
    )
    """

    cursor.execute(
        insert_query,
        (
            file_name,
            document_name,
            file_type,
            file_size,
            cloud_path,
            document_group_id,
            version_number,
            is_latest
        )
    )

    connection.commit()

    document_id = cursor.lastrowid

    cursor.close()
    connection.close()

    return document_id