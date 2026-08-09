
import { useState } from "react";
import UploadForm from "../components/UploadForm";
import DocumentList from "../components/DocumentList";

function DocumentUpload() {

  const [uploadedFiles, setUploadedFiles] = useState([]);
  

  const handleUploadSuccess = (result) => {

  const newDocument = {
    id: result.document_id,
    name: result.data?.original_filename || "Document",
    documentName: result.document_name || "Document",
    version: result.version_number,
    groupId: result.document_group_id,
    status: "Ready",
    uploadedAt: new Date().toLocaleString(),
  };

  setUploadedFiles((previous) => [
    newDocument,
    ...previous,
  ]);
};

  return (
    <div className="documents-page">

      {/* Heading */}
      <div className="page-heading">

        <div>
          <h1>Documents</h1>

          <p>
            Upload and manage your documents and versions
          </p>
        </div>

      </div>

      {/* Upload */}
      <div className="content-card">

        <div className="card-header">

          <div>
            <h2>Upload Documents</h2>

            <p>
              Upload a document to create a new document or add a new version.
            </p>
          </div>

        </div>

        <UploadForm
          onUploadSuccess={handleUploadSuccess}
        />

      </div>

      {/* Uploaded files */}
      <div className="content-card uploaded-card">

        <div className="card-header">

          <div>
            <h2>Uploaded Files</h2>

            <p>
              Recently uploaded documents
            </p>
          </div>

          {uploadedFiles.length > 0 && (
            <span className="file-count">
              {uploadedFiles.length} file
              {uploadedFiles.length !== 1 ? "s" : ""}
            </span>
          )}

        </div>

        {uploadedFiles.length === 0 ? (

  <div className="empty-state">

    <div className="empty-icon">
      ▤
    </div>

    <h3>No documents uploaded yet</h3>

    <p>
      Upload your first document using the area above.
    </p>

  </div>

) : (

  <div className="document-table-wrapper">

    {Object.values(
      uploadedFiles.reduce((groups, file) => {

        if (!groups[file.groupId]) {
          groups[file.groupId] = {
            groupId: file.groupId,
            documentName: file.documentName,
            versions: [],
          };
        }

        groups[file.groupId].versions.push(file);

        return groups;

      }, {})
    ).map((group) => {

      const sortedVersions = [...group.versions].sort(
        (a, b) => b.version - a.version
      );

      const latestVersion = sortedVersions[0];

      return (
        <div
          key={group.groupId}
          className="document-group"
        >

          {/* Group Header */}

          <div className="document-group-header">

            <div>

              <h3>
                {group.documentName}
              </h3>

              <p>
                Group {group.groupId} ·{" "}
                {group.versions.length}{" "}
                {group.versions.length === 1
                  ? "version"
                  : "versions"}
              </p>

            </div>

            <div>

              <span className="version-badge">
                v{latestVersion.version} Latest
              </span>

            </div>

          </div>


          {/* Versions */}

          <table className="document-table">

            <thead>
              <tr>
                <th>File Name</th>
                <th>Version</th>
                <th>Upload Time</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {sortedVersions.map((file) => (

                <tr key={file.id}>

                  <td>

                    <div className="table-file">

                      <div className="small-file-icon">
                        ▤
                      </div>

                      <span>
                        {file.name}
                      </span>

                    </div>

                  </td>

                  <td>

                    <span className="version-badge">
                      v{file.version}
                    </span>

                    {file.version === latestVersion.version && (
                      <span
                        className="status-badge ready"
                        style={{ marginLeft: "8px" }}
                      >
                        Latest
                      </span>
                    )}

                  </td>

                  <td>
                    {file.uploadedAt}
                  </td>

                  <td>

                    <span className="status-badge ready">
                      {file.status}
                    </span>

                  </td>

                  <td>

                    <button className="view-button">
                      View Details
                    </button>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>
      );

    })}

  </div>

)}

      </div>

    </div>
  );
}

export default DocumentUpload;