import { useRef, useState } from "react";
import apiClient from "../services/api";

function UploadForm({ documentGroups = [], onUploadSuccess }) {
  const fileInputRef = useRef(null);

  const [selectedFiles, setSelectedFiles] = useState([]);
  const [selectedGroupId, setSelectedGroupId] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const validateAndAddFiles = (fileList) => {
    setMessage("");
    setError("");

    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain",
    ];

    const validFiles = [];
    let invalidCount = 0;

    Array.from(fileList).forEach((file) => {
      const ext = file.name.split(".").pop().toLowerCase();
      const isAllowedExt = ["pdf", "docx", "txt"].includes(ext);

      if ((allowedTypes.includes(file.type) || isAllowedExt) && file.size <= 30 * 1024 * 1024) {
        // Prevent duplicate file names in selection
        if (!selectedFiles.some((f) => f.name === file.name)) {
          validFiles.push(file);
        }
      } else {
        invalidCount++;
      }
    });

    if (invalidCount > 0) {
      setError(`${invalidCount} file(s) were skipped (unsupported format or >30 MB).`);
    }

    if (validFiles.length > 0) {
      setSelectedFiles((prev) => [...prev, ...validFiles]);
    }
  };

  const handleInputChange = (event) => {
    if (event.target.files && event.target.files.length > 0) {
      validateAndAddFiles(event.target.files);
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    if (event.dataTransfer.files && event.dataTransfer.files.length > 0) {
      validateAndAddFiles(event.dataTransfer.files);
    }
  };

  const removeFile = (index) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const clearAllFiles = () => {
    setSelectedFiles([]);
    setMessage("");
    setError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleBatchUpload = async () => {
    if (selectedFiles.length === 0) {
      setError("Please select at least one file to upload.");
      return;
    }

    try {
      setUploading(true);
      setError("");
      setMessage("");

      const formData = new FormData();
      selectedFiles.forEach((file) => {
        formData.append("files", file);
      });

      if (selectedGroupId) {
        formData.append("group_id", selectedGroupId);
      }

      const response = await apiClient.post("/documents/upload-batch", formData);

      setMessage(`Successfully uploaded and processed ${selectedFiles.length} file(s).`);

      if (onUploadSuccess) {
        onUploadSuccess(response.data);
      }

      setSelectedFiles([]);
      setSelectedGroupId("");
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err) {
      setError(err.response?.data?.detail || err.message || "Batch upload failed.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="upload-section">
      {/* Dropzone with Multi-File support */}
      <div
        className={`upload-dropzone ${isDragging ? "dragging" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
      >
        <div className="upload-icon">↑</div>
        <h3>Upload Documents (Select multiple files)</h3>
        <p>Drag and drop multiple files here, or browse from your computer</p>

        <button
          type="button"
          className="browse-button"
          onClick={() => fileInputRef.current?.click()}
        >
          Choose Files
        </button>

        <span className="file-types">
          Select multiple PDF, DOCX or TXT files · Max 30 MB per file
        </span>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.docx,.txt"
          onChange={handleInputChange}
          hidden
        />
      </div>

      {/* Selected File Queue */}
      {selectedFiles.length > 0 && (
        <div style={{ marginTop: "16px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
            <strong style={{ fontSize: "12px", color: "#334155" }}>
              Selected Files ({selectedFiles.length}):
            </strong>
            <button
              type="button"
              onClick={clearAllFiles}
              style={{ background: "transparent", border: "none", color: "#ef4444", fontSize: "11px", cursor: "pointer", fontWeight: "600" }}
            >
              Clear All
            </button>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "6px", maxHeight: "180px", overflowY: "auto" }}>
            {selectedFiles.map((file, idx) => (
              <div
                key={idx}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "8px 12px",
                  background: "#f8fafc",
                  border: "1px solid #e2e8f0",
                  borderRadius: "8px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <span style={{ fontSize: "13px", color: "#6366f1" }}>▤</span>
                  <span style={{ fontSize: "12px", fontWeight: "600", color: "#1e293b" }}>
                    {file.name}
                  </span>
                  <small style={{ color: "#94a3b8", fontSize: "10px" }}>
                    ({(file.size / 1024 / 1024).toFixed(2)} MB)
                  </small>
                </div>

                <button
                  type="button"
                  onClick={() => removeFile(idx)}
                  style={{ background: "transparent", border: "none", color: "#94a3b8", fontSize: "14px", cursor: "pointer" }}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          {/* Group assignment */}
          {documentGroups && documentGroups.length > 0 && (
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "12px" }}>
              <label style={{ fontSize: "11px", color: "#64748b", fontWeight: "600" }}>
                Target Group:
              </label>
              <select
                value={selectedGroupId}
                onChange={(e) => setSelectedGroupId(e.target.value)}
                style={{
                  padding: "6px 12px",
                  borderRadius: "6px",
                  border: "1px solid #cbd5e1",
                  fontSize: "11px",
                  color: "#1e293b",
                  background: "#ffffff",
                  flex: 1,
                }}
              >
                <option value="">Auto-group by file name / Create New Group</option>
                {documentGroups.map((g) => (
                  <option key={g.document_group_id} value={g.document_group_id}>
                    Add all as new versions to: {g.group_name} (Current: v{g.latest_version})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}

      {error && <div className="upload-message error" style={{ marginTop: "12px" }}>{error}</div>}
      {message && <div className="upload-message success" style={{ marginTop: "12px" }}>✓ {message}</div>}

      <div className="upload-actions" style={{ marginTop: "16px" }}>
        <button
          type="button"
          className="secondary-button"
          onClick={clearAllFiles}
          disabled={selectedFiles.length === 0 || uploading}
        >
          Clear
        </button>

        <button
          type="button"
          className="primary-button"
          onClick={handleBatchUpload}
          disabled={selectedFiles.length === 0 || uploading}
        >
          {uploading
            ? `Uploading & Processing ${selectedFiles.length} file(s)...`
            : `Upload ${selectedFiles.length > 1 ? `${selectedFiles.length} Files` : "Document"}`}
        </button>
      </div>
    </div>
  );
}

export default UploadForm;