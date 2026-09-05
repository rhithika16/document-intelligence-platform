import { useState, useEffect } from "react";
import UploadForm from "../components/UploadForm";
import MarkdownReport from "../components/MarkdownReport";
import apiClient from "../services/api";

function DocumentUpload({ searchQuery = "", onNavigateToComparison }) {
  const [documentGroups, setDocumentGroups] = useState([]);
  const [loadingGroups, setLoadingGroups] = useState(true);
  const [selectedVersionsToCompare, setSelectedVersionsToCompare] = useState({});

  const [analyzingVersion, setAnalyzingVersion] = useState(null);
  const [analysisModalOpen, setAnalysisModalOpen] = useState(false);
  const [analysisData, setAnalysisData] = useState(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisError, setAnalysisError] = useState("");

  const fetchGroups = async () => {
    try {
      setLoadingGroups(true);
      const res = await apiClient.get("/documents/groups");
      setDocumentGroups(res.data.groups || []);
    } catch (err) {
      console.error("Error fetching document groups:", err);
    } finally {
      setLoadingGroups(false);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  const handleUploadSuccess = () => {
    fetchGroups();
  };

  const handleAnalyzeClick = async (version) => {
    setAnalyzingVersion(version);
    setAnalysisModalOpen(true);
    setAnalysisLoading(true);
    setAnalysisError("");
    setAnalysisData(null);

    try {
      const res = await apiClient.post(`/analysis/analyze-stored/${version.version_id}`);
      setAnalysisData(res.data);
    } catch (err) {
      setAnalysisError(err.response?.data?.detail || "Failed to analyze document.");
    } finally {
      setAnalysisLoading(false);
    }
  };

  const handleVersionSelectForCompare = (groupId, versionId) => {
    setSelectedVersionsToCompare((prev) => {
      const currentSelected = prev[groupId] || [];
      const updated = currentSelected.includes(versionId)
        ? currentSelected.filter((id) => id !== versionId)
        : [...currentSelected, versionId];
      return { ...prev, [groupId]: updated };
    });
  };

  const handleClearSelected = (groupId) => {
    setSelectedVersionsToCompare((prev) => ({ ...prev, [groupId]: [] }));
  };

  const handleCompareSelected = (groupId) => {
    const selected = selectedVersionsToCompare[groupId] || [];
    if (selected.length < 2) {
      alert("Please select at least 2 versions to compare.");
      return;
    }

    if (onNavigateToComparison) {
      if (selected.length === 2) {
        onNavigateToComparison({
          mode: "stored",
          v1_id: selected[0],
          v2_id: selected[1],
        });
      } else {
        onNavigateToComparison({
          mode: "subset_evolution",
          version_ids: selected,
        });
      }
    }
  };

  const handleCompareWithLatest = (version, latestVersion) => {
    if (version.version_id === latestVersion.version_id) {
      alert("This is already the latest version.");
      return;
    }
    if (onNavigateToComparison) {
      onNavigateToComparison({
        mode: "stored",
        v1_id: version.version_id,
        v2_id: latestVersion.version_id,
      });
    }
  };

  const handleCompareAllEvolution = (groupId) => {
    if (onNavigateToComparison) {
      onNavigateToComparison({
        mode: "evolution",
        document_group_id: groupId,
      });
    }
  };

  // Filter groups by topbar search query
  const filteredGroups = documentGroups.filter((g) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    const matchesGroupName = g.group_name?.toLowerCase().includes(q);
    const matchesFiles = g.versions?.some((v) =>
      v.file_name?.toLowerCase().includes(q) || String(v.version_number).includes(q)
    );
    return matchesGroupName || matchesFiles;
  });

  return (
    <div className="documents-page">
      <div className="page-heading">
        <div>
          <h1>Documents</h1>
          <p>Upload and manage document groups and their version lifecycles</p>
        </div>
      </div>

      <div className="content-card">
        <div className="card-header">
          <div>
            <h2>Upload Documents</h2>
            <p>Upload a new document group or append a version to an existing group.</p>
          </div>
        </div>
        <UploadForm
          documentGroups={documentGroups}
          onUploadSuccess={handleUploadSuccess}
        />
      </div>

      <div className="content-card uploaded-card">
        <div className="card-header">
          <div>
            <h2>Stored Document Groups</h2>
            <p>
              {searchQuery
                ? `Showing search results for "${searchQuery}"`
                : "Organized version histories saved in MySQL"}
            </p>
          </div>
          {filteredGroups.length > 0 && (
            <span className="file-count">
              {filteredGroups.length} Document Group{filteredGroups.length !== 1 ? "s" : ""}
            </span>
          )}
        </div>

        {loadingGroups ? (
          <div className="empty-state">
            <p>Loading document versions...</p>
          </div>
        ) : filteredGroups.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">▤</div>
            <h3>
              {searchQuery ? `No documents match "${searchQuery}"` : "No documents stored in MySQL yet"}
            </h3>
            <p>
              {searchQuery ? "Try searching for a different keyword." : "Upload your first document using the area above."}
            </p>
          </div>
        ) : (
          <div className="document-table-wrapper">
            {filteredGroups.map((group) => {
              const versions = group.versions || [];
              const latestVersion = versions[0];
              const selectedForGroup =
                selectedVersionsToCompare[group.document_group_id] || [];

              return (
                <div key={group.document_group_id} className="document-group">
                  <div className="document-group-header">
                    <div className="document-group-title">
                      <div className="document-group-icon">▤</div>
                      <div>
                        <h3>{group.group_name}</h3>
                        <p>
                          Document Group · {versions.length}{" "}
                          {versions.length === 1
                            ? "uploaded version"
                            : "uploaded versions"}
                        </p>
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                      {versions.length >= 2 && (
                        <button
                          type="button"
                          className="secondary-button"
                          style={{ padding: "6px 12px", fontSize: "11px" }}
                          onClick={() =>
                            handleCompareAllEvolution(group.document_group_id)
                          }
                        >
                          ✦ Full Evolution ({versions.length} versions)
                        </button>
                      )}

                      {selectedForGroup.length >= 2 && (
                        <button
                          type="button"
                          className="primary-button"
                          style={{ padding: "6px 12px", fontSize: "11px" }}
                          onClick={() =>
                            handleCompareSelected(group.document_group_id)
                          }
                        >
                          Compare Selected ({selectedForGroup.length})
                        </button>
                      )}

                      {selectedForGroup.length > 0 && (
                        <button
                          type="button"
                          className="secondary-button"
                          style={{ padding: "6px 10px", fontSize: "11px", color: "#ef4444" }}
                          onClick={() => handleClearSelected(group.document_group_id)}
                        >
                          Clear
                        </button>
                      )}

                      <span className="version-badge" style={{ background: "#dcfce7", color: "#166534" }}>
                        Current: v{group.latest_version}
                      </span>
                    </div>
                  </div>

                  <div className="version-list-container">
                    <div className="version-list-heading">
                      <span>
                        Version history (Select 2 for pairwise diff, or 3+ for evolution timeline)
                      </span>
                      <span>{versions.length} versions available</span>
                    </div>

                    <table className="document-table">
                      <thead>
                        <tr>
                          <th style={{ width: "30px" }}>Select</th>
                          <th>File Name</th>
                          <th>Version</th>
                          <th>Images</th>
                          <th>Words</th>
                          <th>Uploaded</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {versions.map((file) => {
                          const isSelected = selectedForGroup.includes(
                            file.version_id
                          );
                          const isLatest =
                            file.version_number === group.latest_version;

                          return (
                            <tr key={file.version_id}>
                              <td>
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() =>
                                    handleVersionSelectForCompare(
                                      group.document_group_id,
                                      file.version_id
                                    )
                                  }
                                />
                              </td>
                              <td>
                                <div className="table-file">
                                  <div className="small-file-icon">▤</div>
                                  <div className="table-file-details">
                                    <span>{file.file_name}</span>
                                    {isLatest && (
                                      <small style={{ color: "#16a34a", fontWeight: "700" }}>
                                        ● Current Version (v{file.version_number})
                                      </small>
                                    )}
                                  </div>
                                </div>
                              </td>
                              <td>
                                <span className="version-badge">
                                  v{file.version_number}
                                </span>
                              </td>
                              <td>
                                {file.has_images ? (
                                  <span style={{ fontSize: "10px", color: "#4f46e5", fontWeight: "600" }}>
                                    🖼️ {file.image_count} {file.image_count === 1 ? "image" : "images"}
                                  </span>
                                ) : (
                                  <span style={{ fontSize: "10px", color: "#94a3b8" }}>
                                    No images
                                  </span>
                                )}
                              </td>
                              <td>
                                <span style={{ fontSize: "10px", color: file.word_count > 0 ? "#1e293b" : "#94a3b8" }}>
                                  {file.word_count || 0}
                                </span>
                              </td>
                              <td>
                                {file.upload_time
                                  ? new Date(file.upload_time).toLocaleString([], {
                                      month: "short",
                                      day: "numeric",
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })
                                  : "Recently"}
                              </td>
                              <td>
                                <span className="status-badge ready">Ready</span>
                              </td>
                              <td>
                                <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                                  <button
                                    type="button"
                                    className="view-button"
                                    onClick={() => handleAnalyzeClick(file)}
                                  >
                                    Analyze
                                  </button>

                                  {!isLatest && (
                                    <button
                                      type="button"
                                      className="view-button"
                                      style={{
                                        color: "#b45309",
                                        background: "#fef3c7",
                                        padding: "4px 8px",
                                        borderRadius: "6px",
                                        fontWeight: "600",
                                      }}
                                      onClick={() =>
                                        handleCompareWithLatest(
                                          file,
                                          latestVersion
                                        )
                                      }
                                      title={`Compare v${file.version_number} with the latest version v${group.latest_version}`}
                                    >
                                      ⇄ Compare with v{group.latest_version}
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {analysisModalOpen && (
        <div className="modal-backdrop" onClick={() => setAnalysisModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>AI Document Analysis</h3>
                <small style={{ color: "#64748b" }}>
                  {analyzingVersion?.file_name} (v{analyzingVersion?.version_number})
                </small>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setAnalysisModalOpen(false)}
              >
                ✕
              </button>
            </div>

            <div className="modal-body">
              {analysisLoading && (
                <div className="empty-state">
                  <p>Analyzing document with Gemini AI...</p>
                </div>
              )}

              {analysisError && (
                <div className="upload-message error">{analysisError}</div>
              )}

              {analysisData && (
                <MarkdownReport
                  content={analysisData.analysis}
                  title={analysisData.document_name}
                  subtitle={`Single Document Intelligence Breakdown · ${analysisData.statistics?.word_count ?? 0} words`}
                  status="Analyzed"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DocumentUpload;