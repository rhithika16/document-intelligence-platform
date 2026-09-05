from fastapi import APIRouter
from database.connection import get_db_connection

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/stats")
def get_dashboard_statistics():
    """
    Aggregates metrics directly from MySQL for the executive dashboard.
    """
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    # 1. Total Document Groups
    cursor.execute("SELECT COUNT(DISTINCT document_group_id) AS total_groups FROM documents")
    total_groups = cursor.fetchone()["total_groups"] or 0

    # 2. Total Versions, Total Words, Total Images
    cursor.execute("""
        SELECT 
            COUNT(id) AS total_versions,
            COALESCE(SUM(word_count), 0) AS total_words,
            COALESCE(SUM(image_count), 0) AS total_images
        FROM documents
    """)
    totals = cursor.fetchone()

    # 3. File format breakdown (PDF, DOCX, TXT)
    cursor.execute("""
        SELECT 
            LOWER(SUBSTRING_INDEX(file_name, '.', -1)) AS ext,
            COUNT(id) AS count
        FROM documents
        GROUP BY ext
    """)
    distribution = cursor.fetchall()

    # 4. Recent Version Activity Stream (Last 6 entries)
    cursor.execute("""
        SELECT 
            d.id AS version_id,
            d.document_group_id,
            COALESCE(dg.group_name, d.document_name, 'Document') AS group_name,
            d.file_name,
            d.version_number,
            d.word_count,
            d.has_images,
            d.image_count,
            d.is_latest,
            d.upload_time
        FROM documents d
        LEFT JOIN document_groups dg ON d.document_group_id = dg.id
        ORDER BY d.id DESC
        LIMIT 6
    """)
    recent_activity = cursor.fetchall()

    cursor.close()
    connection.close()

    return {
        "metrics": {
            "total_groups": total_groups,
            "total_versions": totals["total_versions"] or 0,
            "total_words": int(totals["total_words"] or 0),
            "total_images": int(totals["total_images"] or 0)
        },
        "distribution": distribution,
        "recent_activity": [
            {
                "version_id": r["version_id"],
                "document_group_id": r["document_group_id"],
                "group_name": r["group_name"],
                "file_name": r["file_name"],
                "version_number": r["version_number"],
                "word_count": r["word_count"] or 0,
                "has_images": bool(r["has_images"]),
                "image_count": r["image_count"] or 0,
                "is_latest": bool(r["is_latest"]),
                "upload_time": str(r["upload_time"])
            }
            for r in recent_activity
        ]
    }