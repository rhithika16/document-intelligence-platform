from database.connection import get_db_connection


def save_document_metadata(
    file_name,
    document_name,
    file_type,
    file_size,
    cloud_path,
    document_group_id,
    version_number,
    extracted_text="",
    has_images=False,
    image_count=0,
    word_count=0,
    is_latest=True
):
    connection = get_db_connection()
    cursor = connection.cursor()

    # 1. Mark previous versions in this group as not latest
    update_query = """
    UPDATE documents
    SET is_latest = FALSE
    WHERE document_group_id = %s
    """
    cursor.execute(update_query, (document_group_id,))

    # 2. Insert new version with extracted text and image stats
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
        extracted_text,
        has_images,
        image_count,
        word_count,
        is_latest
    )
    VALUES
    (
        %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s
    )
    """

    cursor.execute(
        insert_query,
        (
            file_name,
            document_name,
            file_type,
            file_size,
            cloud_path or "local",
            document_group_id,
            version_number,
            extracted_text,
            1 if has_images else 0,
            image_count,
            word_count,
            is_latest
        )
    )

    connection.commit()
    document_id = cursor.lastrowid

    cursor.close()
    connection.close()

    return document_id