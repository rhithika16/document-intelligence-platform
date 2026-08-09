function VersionHistory({
  group,
  versions,
  loading,
  onClose,
}) {
  return (
    <section className="version-history-section">

      <div className="version-history-header">

        <div>
          <h2>{group.group_name}</h2>

          <p>
            Version History
          </p>
        </div>

        <button
          className="close-history-button"
          onClick={onClose}
        >
          ×
        </button>

      </div>


      {loading ? (
        <div className="documents-loading">
          Loading version history...
        </div>
      ) : (
        <div className="version-list">

          {versions.map((version) => (

            <div
              className="version-row"
              key={version.id}
            >

              <div className="version-number">
                v{version.version_number}
              </div>


              <div className="version-file">

                <strong>
                  {version.file_name}
                </strong>

                <span>
                  {new Date(
                    version.upload_time
                  ).toLocaleString()}
                </span>

              </div>


              <div className="version-status">

                {version.is_latest ? (
                  <span className="latest-badge">
                    Latest
                  </span>
                ) : (
                  <span className="old-version">
                    Previous
                  </span>
                )}

              </div>

            </div>

          ))}

        </div>
      )}


      <div className="version-history-actions">

        <button
          className="secondary-button"
          onClick={onClose}
        >
          Close
        </button>

        <button
          className="primary-button"
          disabled
        >
          Compare Versions
        </button>

      </div>

    </section>
  );
}

export default VersionHistory;