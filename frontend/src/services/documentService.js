// const API_BASE_URL = "http://127.0.0.1:8000";

// export async function uploadDocument(file) {

//     const formData = new FormData();

//     formData.append("file", file);

//     const response = await fetch(
//         `${API_BASE_URL}/documents/upload`,
//         {
//             method: "POST",
//             body: formData,
//         }
//     );

//     const data = await response.json();

//     if (!response.ok) {

//         throw new Error(
//             data.detail || "Unable to upload document."
//         );
//     }

//     return data;
// }

const API_BASE_URL = "http://127.0.0.1:8000";

/*
 * Upload a document.
 *
 * The backend automatically decides:
 * - document name
 * - document group
 * - version number
 * - latest version
 */
export async function uploadDocument(file) {
  const formData = new FormData();

  formData.append("file", file);

  const response = await fetch(
    `${API_BASE_URL}/documents/upload`,
    {
      method: "POST",
      body: formData,
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Unable to upload document."
    );
  }

  return data;
}


/*
 * Get all logical document groups.
 *
 * Example response:
 *
 * Employee Policy
 *   version_count: 3
 *   latest_version: 3
 *
 * Leave Policy
 *   version_count: 2
 *   latest_version: 2
 */
export async function getDocumentGroups() {
  const response = await fetch(
    `${API_BASE_URL}/documents/groups`
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Unable to fetch document groups."
    );
  }

  return data.groups;
}


/*
 * Get all versions belonging to one document group.
 *
 * Example:
 *
 * /documents/groups/1/versions
 */
export async function getVersionHistory(documentGroupId) {
  const response = await fetch(
    `${API_BASE_URL}/documents/groups/${documentGroupId}/versions`
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Unable to fetch version history."
    );
  }

  return data.versions;
}