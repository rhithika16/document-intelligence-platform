from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from database.connection import get_db_connection

router = APIRouter(prefix="/reports", tags=["Reports"])


class SaveReportRequest(BaseModel):
    title: str
    document_name: str
    report_type: str  # 'Single Analysis' | 'Version Diff' | 'Evolution Timeline'
    content: str


@router.post("/save")
def save_report_api(req: SaveReportRequest):
    connection = get_db_connection()
    cursor = connection.cursor()

    query = """
    INSERT INTO reports (title, document_name, report_type, content)
    VALUES (%s, %s, %s, %s)
    """
    cursor.execute(query, (req.title, req.document_name, req.report_type, req.content))
    connection.commit()
    report_id = cursor.lastrowid

    cursor.close()
    connection.close()

    return {"message": "Report saved successfully.", "report_id": report_id}


@router.get("/list")
def list_reports_api():
    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    query = "SELECT id, title, document_name, report_type, content, created_at FROM reports ORDER BY id DESC"
    cursor.execute(query)
    reports = cursor.fetchall()

    cursor.close()
    connection.close()

    return {
        "message": "Reports retrieved successfully.",
        "reports": [
            {
                "id": r["id"],
                "title": r["title"],
                "document_name": r["document_name"],
                "report_type": r["report_type"],
                "content": r["content"],
                "created_at": str(r["created_at"])
            }
            for r in reports
        ]
    }


@router.delete("/{report_id}")
def delete_report_api(report_id: int):
    connection = get_db_connection()
    cursor = connection.cursor()

    query = "DELETE FROM reports WHERE id = %s"
    cursor.execute(query, (report_id,))
    connection.commit()

    cursor.close()
    connection.close()

    return {"message": "Report deleted successfully."}