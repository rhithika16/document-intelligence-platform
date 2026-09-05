import "../styles/comparison.css";

function DiffViewer({ diffLines, file1Name, file2Name }) {
  if (!diffLines || diffLines.length === 0) {
    return (
      <div className="empty-diff">
        <p>No line differences detected between these two documents.</p>
      </div>
    );
  }

  return (
    <div className="diff-viewer-wrapper">
      <div className="diff-header-bar">
        <div className="diff-col-header old-header">
          <span>Base Document:</span>
          <strong>{file1Name}</strong>
        </div>
        <div className="diff-col-header new-header">
          <span>Newer Document:</span>
          <strong>{file2Name}</strong>
        </div>
      </div>

      <div className="diff-table-container">
        <table className="diff-table">
          <thead>
            <tr>
              <th className="line-num-col">v1</th>
              <th className="line-num-col">v2</th>
              <th className="type-col"></th>
              <th className="content-col">Content Comparison</th>
            </tr>
          </thead>
          <tbody>
            {diffLines.map((row, index) => {
              const isAdded = row.type === "added";
              const isDeleted = row.type === "deleted";
              const isModified = row.type === "modified";
              const isUnchanged = row.type === "unchanged";

              let symbol = " ";
              if (isAdded) symbol = "+";
              if (isDeleted) symbol = "-";
              if (isModified) symbol = "~";

              return (
                <tr
                  key={index}
                  className={`diff-row ${row.type}`}
                >
                  <td className="line-number old-num">
                    {row.old_line_number || ""}
                  </td>
                  <td className="line-number new-num">
                    {row.new_line_number || ""}
                  </td>
                  <td className="diff-symbol">{symbol}</td>
                  <td className="diff-text">
                    {isDeleted && (
                      <span className="diff-deleted-text">{row.old_text}</span>
                    )}
                    {isAdded && (
                      <span className="diff-added-text">{row.new_text}</span>
                    )}
                    {isModified && (
                      <div className="diff-modified-block">
                        <div className="mod-old">
                          <span className="mod-tag">OLD:</span> {row.old_text}
                        </div>
                        <div className="mod-new">
                          <span className="mod-tag">NEW:</span> {row.new_text}
                        </div>
                      </div>
                    )}
                    {isUnchanged && (
                      <span>{row.new_text || row.old_text || "\u00A0"}</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default DiffViewer;