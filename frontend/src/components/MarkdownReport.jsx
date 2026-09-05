import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import apiClient from "../services/api";
import "../styles/analysis.css";

function sanitizeReportMarkdown(markdown) {
  if (!markdown) return "";

  let text = markdown;

  // 1. Convert LaTeX math arrows
  text = text
    .replace(/\\rightarrow/g, "➔")
    .replace(/\$➔\$/g, "➔")
    .replace(/\$\s*➔\s*\$/g, "➔")
    .replace(/\$\s*\\rightarrow\s*\$/g, "➔")
    .replace(/\$\s*->\s*\$/g, "➔");

  // 2. Fix numbered main section headers so they become distinct H2 headers rather than restarting <ol> lists
  text = text
    .replace(/^\s*(?:#{1,3}\s*)?1\.\s*Summary\s*[:\-]*/gim, "\n\n## 1. Summary\n\n")
    .replace(/^\s*(?:#{1,3}\s*)?2\.\s*Key Points\s*[:\-]*/gim, "\n\n## 2. Key Points\n\n")
    .replace(/^\s*(?:#{1,3}\s*)?3\.\s*Important Information\s*[:\-]*/gim, "\n\n## 3. Important Information\n\n")
    .replace(/^\s*(?:#{1,3}\s*)?4\.\s*Potential Issues.*$/gim, "\n\n## 4. Potential Issues\n\n")
    .replace(/^\s*(?:#{1,3}\s*)?5\.\s*Recommendations\s*[:\-]*/gim, "\n\n## 5. Recommendations\n\n");

  // 3. Clean triple asterisks: '***Title:***' or 'Title:***'
  text = text
    .replace(/\*\*\*([^\*]+)\*\*\*/g, "**$1**")
    .replace(/([A-Za-z0-9\s]+):\*\*\*/g, "**$1:**")
    .replace(/\*\*\*([A-Za-z0-9\s]+):/g, "**$1:**");

  // 4. Clean unspaced bullet items: '*Key Changes: None' -> '- **Key Changes:** None'
  text = text.replace(/^\*([A-Za-z0-9\s\(\)\/]+):/gm, "- **$1:**");
  text = text.replace(/^([A-Za-z0-9\s\(\)\/]+):\*/gm, "- **$1:**");
  text = text.replace(/^\*([A-Za-z0-9])/gm, "- **$1");

  // 5. Transform raw HTML risk spans into clean styled badges
  text = text
    .replace(/<span style="color:red">([^<]+)<\/span>/gi, "🔴 **$1**")
    .replace(/<span style="color:orange">([^<]+)<\/span>/gi, "🟠 **$1**")
    .replace(/<span style="color:green">([^<]+)<\/span>/gi, "🟢 **$1**")
    .replace(/<[^>]*>/g, "");

  // 6. Normalize list bullets
  text = text
    .replace(/^[ \t]*[•●▪+]\s*/gm, "- ")
    .replace(/^[ \t]*-\s*\*\*/gm, "- **");

  return text.trim();
}

function MarkdownReport({ content, title, subtitle, status = "Analyzed", reportType = "AI Analysis" }) {
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!content) return null;

  const sanitized = sanitizeReportMarkdown(content);

  const handlePrintPDF = () => {
    window.print();
  };

  const handleCopyText = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveToReports = async () => {
    try {
      await apiClient.post("/reports/save", {
        title: title || "Document Intelligence Report",
        document_name: title || "Document",
        report_type: reportType,
        content: content,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error("Save report error:", err);
    }
  };

  return (
    <div className="analysis-result-container printable-report">
      {title && (
        <div className="analysis-header">
          <div className="analysis-title-area">
            <span className="analysis-label">AI INTELLIGENCE REPORT</span>
            <h2>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>

          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <button
              type="button"
              className="secondary-button no-print"
              style={{ padding: "6px 12px", fontSize: "11px" }}
              onClick={handleCopyText}
              title="Copy markdown text"
            >
              {copied ? "✓ Copied!" : "📋 Copy"}
            </button>

            <button
              type="button"
              className="secondary-button no-print"
              style={{ padding: "6px 12px", fontSize: "11px", color: saved ? "#16a34a" : "#4f46e5" }}
              onClick={handleSaveToReports}
              title="Save into Reports tab"
            >
              {saved ? "✓ Saved to Reports" : "💾 Save Report"}
            </button>

            <button
              type="button"
              className="primary-button no-print"
              style={{ padding: "6px 12px", fontSize: "11px" }}
              onClick={handlePrintPDF}
              title="Export as PDF"
            >
              📥 Export PDF
            </button>

            <span className="analysis-status no-print">
              <span className="analysis-status-dot"></span>
              {status}
            </span>
          </div>
        </div>
      )}

      <div className="analysis-content">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            h1: ({ children }) => <h2 className="analysis-main-title">{children}</h2>,
            h2: ({ children }) => (
              <div className="analysis-section-heading">
                <h3>{children}</h3>
              </div>
            ),
            h3: ({ children }) => (
              <div className="analysis-section-heading sub">
                <h4>{children}</h4>
              </div>
            ),
            h4: ({ children }) => <h5 className="analysis-subheading">{children}</h5>,
            p: ({ children }) => <p className="analysis-paragraph">{children}</p>,
            ul: ({ children }) => <ul className="analysis-list">{children}</ul>,
            ol: ({ children }) => <ol className="analysis-list ordered">{children}</ol>,
            li: ({ children }) => <li className="analysis-list-item">{children}</li>,
            strong: ({ children }) => <strong className="analysis-highlight">{children}</strong>,
            code: ({ inline, children }) => <code className="report-code-chip">{children}</code>,
            pre: ({ children }) => <div className="report-code-block">{children}</div>,
            table: ({ children }) => (
              <div className="report-table-wrapper">
                <table className="report-table">{children}</table>
              </div>
            ),
            th: ({ children }) => <th>{children}</th>,
            td: ({ children }) => <td>{children}</td>,
          }}
        >
          {sanitized}
        </ReactMarkdown>
      </div>
    </div>
  );
}

export default MarkdownReport;