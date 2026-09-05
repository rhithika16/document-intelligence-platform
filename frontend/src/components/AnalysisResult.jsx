import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import "../styles/analysis.css";

/**
 * Normalizes Gemini Markdown output:
 * 1. Converts numbered main sections into distinct Markdown headers.
 * 2. Strips raw Unicode bullet characters (•, ●, ▪) and converts them to standard Markdown lists.
 * 3. Ensures bold titles inside bullet points have proper spacing.
 */
function formatAnalysis(markdown) {
  if (!markdown) return "";

  let formatted = markdown;

  // Convert numbered section titles into standard H2 headers
  formatted = formatted
    .replace(/^\s*(?:#{1,3}\s*)?1\.\s*Summary\s*$/gim, "\n\n## 1. Summary\n\n")
    .replace(/^\s*(?:#{1,3}\s*)?2\.\s*Key Points\s*$/gim, "\n\n## 2. Key Points\n\n")
    .replace(/^\s*(?:#{1,3}\s*)?3\.\s*Important Information\s*$/gim, "\n\n## 3. Important Information\n\n")
    .replace(/^\s*(?:#{1,3}\s*)?4\.\s*Potential Issues.*$/gim, "\n\n## 4. Potential Issues\n\n")
    .replace(/^\s*(?:#{1,3}\s*)?5\.\s*Recommendations\s*$/gim, "\n\n## 5. Recommendations\n\n");

  // Normalize any literal bullet symbols (•, ●, ▪, *) at start of lines into standard Markdown '- '
  formatted = formatted.replace(/^[ \t]*[•●▪*+-][ \t]*/gm, "- ");

  // Ensure bold markers right after bullet have a clean single space: '- **Text**'
  formatted = formatted.replace(/^[ \t]*-[ \t]*\*\*/gm, "- **");

  return formatted.trim();
}

function AnalysisResult({ result }) {
  if (!result) return null;

  const analysisText = typeof result === "string" ? result : result.analysis;
  const documentName = result.document_name || "Document";
  const statistics = result.statistics || null;

  const formattedAnalysis = formatAnalysis(analysisText);

  return (
    <div className="analysis-result-container">
      {/* Result Header */}
      <div className="analysis-header">
        <div className="analysis-title-area">
          <span className="analysis-label">DOCUMENT INTELLIGENCE</span>
          <h2>{documentName}</h2>
          <p>AI-generated document analysis report</p>
        </div>

        <span className="analysis-status">
          <span className="analysis-status-dot"></span>
          Analyzed
        </span>
      </div>

      {/* Structured Content Area */}
      <div className="analysis-content">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            h2: ({ children }) => (
              <div className="analysis-section-heading">
                <h3>{children}</h3>
              </div>
            ),
            h3: ({ children }) => (
              <h4 className="analysis-subheading">{children}</h4>
            ),
            p: ({ children }) => (
              <p className="analysis-paragraph">{children}</p>
            ),
            ul: ({ children }) => (
              <ul className="analysis-list">{children}</ul>
            ),
            ol: ({ children }) => (
              <ol className="analysis-list ordered">{children}</ol>
            ),
            li: ({ children }) => (
              <li className="analysis-list-item">{children}</li>
            ),
            strong: ({ children }) => (
              <strong className="analysis-highlight">{children}</strong>
            ),
            em: ({ children }) => (
              <em className="analysis-emphasis">{children}</em>
            ),
            hr: () => <div className="analysis-divider"></div>,
          }}
        >
          {formattedAnalysis}
        </ReactMarkdown>
      </div>

      {/* Statistics Footer */}
      {statistics && (
        <div className="document-statistics">
          <div className="stat-item">
            <span>Words</span>
            <strong>{statistics.word_count ?? 0}</strong>
          </div>
          <div className="stat-item">
            <span>Characters</span>
            <strong>{statistics.character_count ?? 0}</strong>
          </div>
          <div className="stat-item">
            <span>Lines</span>
            <strong>{statistics.line_count ?? 0}</strong>
          </div>
        </div>
      )}
    </div>
  );
}

export default AnalysisResult;