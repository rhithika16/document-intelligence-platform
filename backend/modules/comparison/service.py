import difflib
from typing import List, Dict, Any, Tuple
from fastapi import UploadFile, HTTPException
from services.gemini_service import call_gemini
from modules.version.repository import get_version_by_id, get_all_versions_of_group
from modules.processing.extractor import extract_document_content


def compute_line_diff(text1: str, text2: str) -> Tuple[List[Dict[str, Any]], Dict[str, Any]]:
    lines1 = [line.rstrip() for line in (text1 or "").splitlines()]
    lines2 = [line.rstrip() for line in (text2 or "").splitlines()]

    matcher = difflib.SequenceMatcher(None, lines1, lines2)
    diff_lines = []
    
    additions = 0
    deletions = 0
    modifications = 0
    unchanged = 0

    old_lineno = 1
    new_lineno = 1

    for tag, i1, i2, j1, j2 in matcher.get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1):
                diff_lines.append({
                    "type": "unchanged",
                    "old_line_number": old_lineno + k,
                    "new_line_number": new_lineno + k,
                    "old_text": lines1[i1 + k],
                    "new_text": lines2[j1 + k]
                })
            old_lineno += (i2 - i1)
            new_lineno += (j2 - j1)
            unchanged += (i2 - i1)

        elif tag == "replace":
            old_block = lines1[i1:i2]
            new_block = lines2[j1:j2]
            max_len = max(len(old_block), len(new_block))
            
            for k in range(max_len):
                o_txt = old_block[k] if k < len(old_block) else None
                n_txt = new_block[k] if k < len(new_block) else None
                
                diff_lines.append({
                    "type": "modified",
                    "old_line_number": old_lineno + k if o_txt is not None else None,
                    "new_line_number": new_lineno + k if n_txt is not None else None,
                    "old_text": o_txt or "",
                    "new_text": n_txt or ""
                })
            old_lineno += len(old_block)
            new_lineno += len(new_block)
            modifications += max_len

        elif tag == "delete":
            for k in range(i2 - i1):
                diff_lines.append({
                    "type": "deleted",
                    "old_line_number": old_lineno + k,
                    "new_line_number": None,
                    "old_text": lines1[i1 + k],
                    "new_text": ""
                })
            old_lineno += (i2 - i1)
            deletions += (i2 - i1)

        elif tag == "insert":
            for k in range(j2 - j1):
                diff_lines.append({
                    "type": "added",
                    "old_line_number": None,
                    "new_line_number": new_lineno + k,
                    "old_text": "",
                    "new_text": lines2[j1 + k]
                })
            new_lineno += (j2 - j1)
            additions += (j2 - j1)

    similarity_ratio = round(matcher.ratio() * 100, 1) if (lines1 or lines2) else 100.0

    statistics = {
        "similarity_score": similarity_ratio,
        "total_changes": additions + deletions + modifications,
        "additions": additions,
        "deletions": deletions,
        "modifications": modifications,
        "unchanged_lines": unchanged,
        "v1_total_lines": len(lines1),
        "v2_total_lines": len(lines2)
    }

    return diff_lines, statistics


def generate_ai_comparison_explanation(
    text1: str,
    text2: str,
    v1_label: str,
    v2_label: str,
    stats: Dict[str, Any],
    image_info: Dict[str, Any]
) -> str:
    prompt = f"""
You are an Enterprise Document Intelligence AI.
Compare the following two document versions:
- Base Version: {v1_label}
- Target Version: {v2_label}

Statistical Summary:
- Similarity Score: {stats.get('similarity_score')}%
- Text Additions: {stats.get('additions')} lines
- Text Deletions: {stats.get('deletions')} lines
- Text Modifications: {stats.get('modifications')} lines
- Image Assets: Base version has {image_info.get('v1_images', 0)} images; Target version has {image_info.get('v2_images', 0)} images (Change: {image_info.get('image_diff', 0)}).

--- BASE VERSION ---
{(text1 or 'EMPTY DOCUMENT')[:8000]}

--- TARGET VERSION ---
{(text2 or 'EMPTY DOCUMENT')[:8000]}

Provide a clean, executive-grade version comparison report adhering strictly to this markdown format:

1. Summary of Changes
Provide a 2-3 sentence executive summary of the changes between these two specific versions.

2. Key Additions
List specific clauses, rules, or text added. If none, write "None".

3. Removed Content & Impact
List any content removed and its operational impact. If none, write "None".

4. Critical Modifications
Detail any altered terms, numbers, responsibilities, or conditions. If none, write "None".

5. Image & Visual Asset Changes
Detail any image additions, removals, or presence notes.

6. Risk & Impact Analysis
Highlight legal, operational, or compliance risks introduced by this change.

7. Recommendations
Provide actionable suggestions for the document reviewer.
"""
    return call_gemini(prompt)


def compare_stored_versions(v1_id: int, v2_id: int) -> Dict[str, Any]:
    """Compares two stored document versions from MySQL."""
    v1 = get_version_by_id(v1_id)
    v2 = get_version_by_id(v2_id)

    if not v1 or not v2:
        raise HTTPException(status_code=404, detail="One or both document versions not found in database.")

    text1 = v1.get("extracted_text") or ""
    text2 = v2.get("extracted_text") or ""

    diff_lines, statistics = compute_line_diff(text1, text2)

    # Safe retrieval of image counts (handles None from DB)
    v1_images = v1.get("image_count") if v1.get("image_count") is not None else 0
    v2_images = v2.get("image_count") if v2.get("image_count") is not None else 0

    image_info = {
        "v1_images": v1_images,
        "v2_images": v2_images,
        "image_diff": v2_images - v1_images
    }
    statistics["images"] = image_info

    v1_label = f"{v1.get('document_name', 'Document')} (v{v1.get('version_number', 1)})"
    v2_label = f"{v2.get('document_name', 'Document')} (v{v2.get('version_number', 2)})"

    ai_explanation = generate_ai_comparison_explanation(
        text1=text1,
        text2=text2,
        v1_label=v1_label,
        v2_label=v2_label,
        stats=statistics,
        image_info=image_info
    )

    return {
        "message": "Comparison completed successfully.",
        "v1_info": v1,
        "v2_info": v2,
        "statistics": statistics,
        "diff_lines": diff_lines,
        "ai_explanation": ai_explanation
    }


def compare_subset_evolution(version_ids: List[int]) -> Dict[str, Any]:
    """Generates an AI Evolution report on a selected subset of versions."""
    if len(version_ids) < 2:
        raise HTTPException(status_code=400, detail="At least 2 versions are required.")

    versions = []
    for vid in version_ids:
        doc_ver = get_version_by_id(vid)
        if doc_ver:
            versions.append(doc_ver)

    if len(versions) < 2:
        raise HTTPException(status_code=400, detail="Could not load the requested versions from database.")

    # Sort by version number ascending (safely handling None)
    versions.sort(key=lambda x: x.get("version_number") or 0)

    timeline_context = []
    for v in versions:
        word_cnt = v.get("word_count") or 0
        img_cnt = v.get("image_count") or 0
        up_time = str(v.get("upload_time") or "Unknown")
        txt_sample = (v.get("extracted_text") or "EMPTY")[:3000]

        timeline_context.append(
            f"=== VERSION {v.get('version_number', 1)} (Uploaded: {up_time}, Words: {word_cnt}, Images: {img_cnt}) ===\n"
            f"{txt_sample}\n"
        )

    doc_name = versions[0].get("document_name", "Document")
    version_tags = [f"v{v.get('version_number', 1)}" for v in versions]

    prompt = f"""
You are an Enterprise Document Evolution Intelligence AI.
Analyze the version evolution of the document '{doc_name}' across the following {len(versions)} selected versions:
{', '.join(version_tags)}

--- SELECTED VERSIONS ---
{''.join(timeline_context)}

Provide a clean, structured Document Evolution Report:

1. Overall Evolution Summary
Explain the cumulative progression across these selected versions.

2. Version-by-Version Milestone Changes
Summarize each milestone transition (e.g. {version_tags[0]} -> {version_tags[1] if len(version_tags) > 1 else ''}).

3. Visual and Asset Evolution
Summarize changes in document structure and images.

4. Current Risk & Governance Status
Provide a structured risk breakdown (Compliance, Operational, Security).

5. Executive Recommendations
Actionable steps for document owners.
"""

    ai_evolution = call_gemini(prompt)

    return {
        "message": "Evolution analysis generated.",
        "document_name": doc_name,
        "total_versions": len(versions),
        "versions_summary": [
            {
                "version_id": v.get("version_id"),
                "version_number": v.get("version_number"),
                "file_name": v.get("file_name"),
                "upload_time": str(v.get("upload_time")),
                "image_count": v.get("image_count") or 0,
                "word_count": v.get("word_count") or 0
            }
            for v in versions
        ],
        "evolution_report": ai_evolution
    }


def compare_all_versions_evolution(document_group_id: int) -> Dict[str, Any]:
    """Generates an end-to-end AI timeline across all versions of a document group."""
    versions = get_all_versions_of_group(document_group_id)
    if not versions or len(versions) < 2:
        raise HTTPException(
            status_code=400,
            detail="At least 2 versions are required to generate an evolution report."
        )
    return compare_subset_evolution([v["version_id"] for v in versions])


async def compare_documents(file1: UploadFile, file2: UploadFile) -> Dict[str, Any]:
    """Fallback comparison for raw uploaded files."""
    bytes1 = await file1.read()
    bytes2 = await file2.read()

    res1 = extract_document_content(bytes1, file1.filename)
    res2 = extract_document_content(bytes2, file2.filename)

    diff_lines, statistics = compute_line_diff(res1["text"], res2["text"])

    v1_images = res1.get("image_count") or 0
    v2_images = res2.get("image_count") or 0

    image_info = {
        "v1_images": v1_images,
        "v2_images": v2_images,
        "image_diff": v2_images - v1_images
    }
    statistics["images"] = image_info

    ai_explanation = generate_ai_comparison_explanation(
        text1=res1["text"],
        text2=res2["text"],
        v1_label=file1.filename,
        v2_label=file2.filename,
        stats=statistics,
        image_info=image_info
    )

    return {
        "message": "Documents compared successfully.",
        "file1_name": file1.filename,
        "file2_name": file2.filename,
        "statistics": statistics,
        "diff_lines": diff_lines,
        "ai_explanation": ai_explanation
    }