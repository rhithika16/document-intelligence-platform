import { useRef, useState } from "react";
import { uploadDocument } from "../services/documentService";

function UploadForm({ onUploadSuccess }) {

  const fileInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleFile = (file) => {

    setMessage("");
    setError("");

    if (!file) {
      return;
    }

    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Only PDF, DOCX and TXT files are supported.");
      return;
    }

    if (file.size > 30 * 1024 * 1024) {
      setError("File size must be less than 30 MB.");
      return;
    }

    setSelectedFile(file);
  };

  const handleInputChange = (event) => {
    const file = event.target.files[0];
    handleFile(file);
  };

  const handleDrop = (event) => {

    event.preventDefault();

    setIsDragging(false);

    const file = event.dataTransfer.files[0];

    handleFile(file);
  };

  const handleUpload = async () => {

    if (!selectedFile) {
      setError("Please select a file first.");
      return;
    }

    try {

      setUploading(true);
      setError("");
      setMessage("");

      const result = await uploadDocument(selectedFile);

      setMessage(
        `Version ${result.version_number} uploaded successfully.`
      );

      if (onUploadSuccess) {
        onUploadSuccess(result);
      }

      setSelectedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

    } catch (err) {

      setError(err.message);

    } finally {

      setUploading(false);

    }
  };

  return (
    <div className="upload-section">

      {/* Upload area */}
      <div
        className={`upload-dropzone ${
          isDragging ? "dragging" : ""
        }`}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
      >

        <div className="upload-icon">
          ↑
        </div>

        <h3>Drag & drop files here</h3>

        <p>
          Supports PDF, DOCX, TXT — up to 30 MB per file
        </p>

        <button
          type="button"
          className="browse-button"
          onClick={() => fileInputRef.current?.click()}
        >
          Browse Files
        </button>

        <span className="file-types">
          PDF · DOCX · TXT
        </span>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.txt"
          onChange={handleInputChange}
          hidden
        />

      </div>

      {/* Selected file */}
      {selectedFile && (
        <div className="selected-file">

          <div className="file-information">

            <div className="file-icon">
              ▤
            </div>

            <div>
              <strong>{selectedFile.name}</strong>

              <span>
                {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
              </span>
            </div>

          </div>

          <button
            className="remove-file"
            onClick={() => setSelectedFile(null)}
          >
            ×
          </button>

        </div>
      )}

      {/* Messages */}
      {error && (
        <div className="upload-message error">
          {error}
        </div>
      )}

      {message && (
        <div className="upload-message success">
          ✓ {message}
        </div>
      )}

      {/* Upload button */}
      <div className="upload-actions">

        <button
          className="secondary-button"
          onClick={() => setSelectedFile(null)}
        >
          Cancel
        </button>

        <button
          className="primary-button"
          onClick={handleUpload}
          disabled={!selectedFile || uploading}
        >
          {uploading ? "Uploading..." : "Upload"}
        </button>

      </div>

    </div>
  );
}

export default UploadForm;