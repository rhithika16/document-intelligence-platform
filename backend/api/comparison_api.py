import traceback
from typing import List
from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel
from modules.comparison.service import (
    compare_documents,
    compare_stored_versions,
    compare_subset_evolution,
    compare_all_versions_evolution
)

router = APIRouter(prefix="/comparison", tags=["Document Comparison"])


class CompareStoredRequest(BaseModel):
    v1_id: int
    v2_id: int


class CompareSubsetRequest(BaseModel):
    version_ids: List[int]


class CompareAllRequest(BaseModel):
    document_group_id: int


@router.post("/compare-stored")
def compare_stored_endpoint(req: CompareStoredRequest):
    if req.v1_id == req.v2_id:
        raise HTTPException(
            status_code=400,
            detail="Please select two different versions to compare."
        )
    try:
        return compare_stored_versions(req.v1_id, req.v2_id)
    except HTTPException:
        raise
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Comparison failed: {str(e)}")


@router.post("/compare-subset-evolution")
def compare_subset_endpoint(req: CompareSubsetRequest):
    try:
        return compare_subset_evolution(req.version_ids)
    except HTTPException:
        raise
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Evolution comparison failed: {str(e)}")


@router.post("/compare-all-versions")
def compare_all_endpoint(req: CompareAllRequest):
    try:
        return compare_all_versions_evolution(req.document_group_id)
    except HTTPException:
        raise
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Evolution comparison failed: {str(e)}")


@router.post("/compare-files")
async def compare_files_endpoint(
    file1: UploadFile = File(...),
    file2: UploadFile = File(...)
):
    try:
        return await compare_documents(file1, file2)
    except HTTPException:
        raise
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"File comparison failed: {str(e)}")