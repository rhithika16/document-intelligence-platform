import re

from modules.version.repository import (
    create_document_group,
    find_document_group,
    get_next_version_number,
    mark_previous_versions_not_latest,
    get_document_groups,
    get_versions_by_group
)


def get_logical_document_name(filename):
    """
    Converts the uploaded filename into a logical document name.

    Examples:

    Employee Policy_v1.txt
        -> Employee Policy

    Employee Policy_v2.txt
        -> Employee Policy

    Employee Policy_v3.txt
        -> Employee Policy

    Employee Policy.txt
        -> Employee Policy
    """

    # Remove file extension
    document_name = re.sub(
        r"\.[^/.]+$",
        "",
        filename
    ).strip()

    # Remove common version patterns
    document_name = re.sub(
        r"[\s_-]*(?:version|ver|v)[\s_-]*\d+$",
        "",
        document_name,
        flags=re.IGNORECASE
    ).strip()

    return document_name


def get_version_info(filename):

    # Convert filename into logical document name
    document_name = get_logical_document_name(filename)

    # Check whether this document already exists
    existing_group_id = find_document_group(document_name)

    # ---------------------------------
    # New document
    # ---------------------------------
    if existing_group_id is None:

        group_id = create_document_group(document_name)

        return {
            "document_group_id": group_id,
            "version_number": 1,
            "document_name": document_name
        }

    # ---------------------------------
    # Existing document
    # ---------------------------------

    version = get_next_version_number(
        existing_group_id
    )

    mark_previous_versions_not_latest(
        existing_group_id
    )

    return {
        "document_group_id": existing_group_id,
        "version_number": version,
        "document_name": document_name
    }

def list_document_groups():
    return get_document_groups()


def get_document_version_history(document_group_id):
    return get_versions_by_group(document_group_id)