import { useEffect, useState } from "react";
import {
  getDocumentGroups,
  getVersionHistory,
} from "../services/documentService";
import VersionHistory from "./VersionHistory";

function DocumentList({ refreshKey }) {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedGroup, setSelectedGroup] = useState(null);
  const [versions, setVersions] = useState([]);
  const [loadingVersions, setLoadingVersions] = useState(false);

  const loadGroups = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getDocumentGroups();

      setGroups(data);
    } catch (err) {
      setError(
        err.message || "Unable to load documents."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGroups();
  }, [refreshKey]);

  const handleViewHistory = async (group) => {
    try {
      setSelectedGroup(group);
      setLoadingVersions(true);
      setVersions([]);

      const data = await getVersionHistory(
        group.document_group_id
      );

      setVersions(data);
    } catch (err) {
      setError(
        err.message || "Unable to load version history."
      );
    } finally {
      setLoadingVersions(false);
    }
  };

  const handleCloseHistory = () => {
    setSelectedGroup(null);
    setVersions([]);
  };

  if (loading) {
    return (
      <section className="documents-section">
        <div className="section-header">
          <div>
            <h2>Documents</h2>
            <p>Recently uploaded documents</p>
          </div>
        </div>

        <div className="documents-loading">
          Loading documents...
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="documents-section">

        <div className="section-header">

          <div>
            <h2>Documents</h2>
            <p>
              Manage your documents and version history
            </p>
          </div>

          <span className="document-count">
            {groups.length}{" "}
            {groups.length === 1
              ? "document"
              : "documents"}
          </span>

        </div>


        {error && (
          <div className="documents-error">
            {error}
          </div>
        )}


        {groups.length === 0 && !error && (
          <div className="empty-documents">
            <h3>No documents yet</h3>

            <p>
              Upload a document above to get started.
            </p>
          </div>
        )}


        <div className="document-group-list">

          {groups.map((group) => (

            <div
              className="document-group-card"
              key={group.document_group_id}
            >

              <div className="document-group-info">

                <div className="document-icon">
                  ▤
                </div>

                <div>

                  <h3>
                    {group.group_name}
                  </h3>

                  <p>
                    {group.version_count}{" "}
                    {group.version_count === 1
                      ? "version"
                      : "versions"}
                  </p>

                </div>

              </div>


              <div className="document-group-meta">

                <span className="latest-badge">
                  Latest: v{group.latest_version}
                </span>


                <button
                  className="history-button"
                  onClick={() =>
                    handleViewHistory(group)
                  }
                >
                  View Version History
                </button>

              </div>

            </div>

          ))}

        </div>

      </section>


      {selectedGroup && (
        <VersionHistory
          group={selectedGroup}
          versions={versions}
          loading={loadingVersions}
          onClose={handleCloseHistory}
        />
      )}
    </>
  );
}

export default DocumentList;