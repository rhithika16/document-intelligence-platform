import { useState, useEffect } from "react";
import apiClient from "../services/api";
import DiffViewer from "../components/DiffViewer";
import MarkdownReport from "../components/MarkdownReport";
import "../styles/comparison.css";

function CompareVersions({ preLoadedComparison }) {
  const [documentGroups, setDocumentGroups] = useState([]);
  const [selectedGroupId, setSelectedGroupId] = useState("");
  const [v1Id, setV1Id] = useState("");
  const [v2Id, setV2Id] = useState("");

  const [comparisonResult, setComparisonResult] = useState(null);
  const [evolutionResult, setEvolutionResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("diff");

  // 1. Fetch all stored groups and versions
  useEffect(() => {
    const loadGroups = async () => {
      try {
        const res = await apiClient.get("/documents/groups");
        setDocumentGroups(res.data.groups || []);
      } catch (e) {
        console.error("Failed to load groups:", e);
      }
    };
    loadGroups();
  }, []);

  // 2. Handle comparisons triggered from Documents page and sync dropdowns
  useEffect(() => {
    if (preLoadedComparison && documentGroups.length > 0) {
      if (preLoadedComparison.mode === "stored") {
        const id1 = preLoadedComparison.v1_id;
        const id2 = preLoadedComparison.v2_id;

        // Auto-detect matching group to populate dropdowns
        const matchingGroup = documentGroups.find((g) =>
          g.versions?.some((v) => v.version_id === id1 || v.version_id === id2)
        );
        if (matchingGroup) {
          setSelectedGroupId(matchingGroup.document_group_id);
        }

        setV1Id(id1);
        setV2Id(id2);
        runStoredComparison(id1, id2);
      } else if (preLoadedComparison.mode === "subset_evolution") {
        const vIds = preLoadedComparison.version_ids;
        const matchingGroup = documentGroups.find((g) =>
          g.versions?.some((v) => vIds.includes(v.version_id))
        );
        if (matchingGroup) {
          setSelectedGroupId(matchingGroup.document_group_id);
        }
        runSubsetEvolution(vIds);
      } else if (preLoadedComparison.mode === "evolution") {
        setSelectedGroupId(preLoadedComparison.document_group_id);
        runEvolutionComparison(preLoadedComparison.document_group_id);
      }
    }
  }, [preLoadedComparison, documentGroups]);

  const runStoredComparison = async (id1, id2) => {
    setLoading(true);
    setError("");
    setComparisonResult(null);
    setEvolutionResult(null);

    try {
      const res = await apiClient.post("/comparison/compare-stored", {
        v1_id: Number(id1),
        v2_id: Number(id2),
      });
      setComparisonResult(res.data);
      setActiveTab("diff");
    } catch (err) {
      setError(err.response?.data?.detail || "Comparison failed.");
    } finally {
      setLoading(false);
    }
  };

  const runSubsetEvolution = async (versionIds) => {
    setLoading(true);
    setError("");
    setComparisonResult(null);
    setEvolutionResult(null);

    try {
      const res = await apiClient.post("/comparison/compare-subset-evolution", {
        version_ids: versionIds.map(Number),
      });
      setEvolutionResult(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Evolution comparison failed.");
    } finally {
      setLoading(false);
    }
  };

  const runEvolutionComparison = async (groupId) => {
    setLoading(true);
    setError("");
    setComparisonResult(null);
    setEvolutionResult(null);

    try {
      const res = await apiClient.post("/comparison/compare-all-versions", {
        document_group_id: Number(groupId),
      });
      setEvolutionResult(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Evolution comparison failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleManualStoredCompare = () => {
    if (!v1Id || !v2Id) {
      setError("Please select both Version 1 and Version 2.");
      return;
    }
    runStoredComparison(v1Id, v2Id);
  };

  const selectedGroup = documentGroups.find(
    (g) => String(g.document_group_id) === String(selectedGroupId)
  );

  const stats = comparisonResult?.statistics;
  const imageInfo = stats?.images;

  return (
    <div className="compare-page">
      <div className="page-heading">
        <div>
          <h1>Compare Document Versions</h1>
          <p>
            Perform version comparisons, inspect visual diffs, and generate AI lifecycle reports.
          </p>
        </div>
      </div>

      <div className="content-card">
        <div className="card-header">
          <div>
            <h2>Select Stored Versions</h2>
            <p>Choose any two versions from MySQL or compare the entire document evolution</p>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "14px", marginTop: "10px" }}>
          <div>
            <label style={{ display: "block", fontSize: "11px", fontWeight: "600", color: "#475569", marginBottom: "6px" }}>
              1. Document Group
            </label>
            <select
              value={selectedGroupId}
              onChange={(e) => {
                setSelectedGroupId(e.target.value);
                setV1Id("");
                setV2Id("");
              }}
              style={{ width: "100%", padding: "8px 12px", borderRadius: "8px", border: "1px solid #cbd5e1" }}
            >
              <option value="">-- Choose Document Group --</option>
              {documentGroups.map((g) => (
                <option key={g.document_group_id} value={g.document_group_id}>
                  {g.group_name} ({g.versions?.length || 0} versions)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: "block", fontSize: "11px", fontWeight: "600", color: "#475569", marginBottom: "6px" }}>
              2. Base Version
            </label>
            <select
              value={v1Id}
              onChange={(e) => setV1Id(e.target.value)}
              disabled={!selectedGroup}
              style={{ width: "100%", padding: "8px 12px", borderRadius: "8px", border: "1px solid #cbd5e1" }}
            >
              <option value="">-- Select Base Version --</option>
              {selectedGroup?.versions?.map((v) => (
                <option key={v.version_id} value={v.version_id}>
                  v{v.version_number} ({v.file_name})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: "block", fontSize: "11px", fontWeight: "600", color: "#475569", marginBottom: "6px" }}>
              3. Target Version
            </label>
            <select
              value={v2Id}
              onChange={(e) => setV2Id(e.target.value)}
              disabled={!selectedGroup}
              style={{ width: "100%", padding: "8px 12px", borderRadius: "8px", border: "1px solid #cbd5e1" }}
            >
              <option value="">-- Select Target Version --</option>
              {selectedGroup?.versions?.map((v) => (
                <option key={v.version_id} value={v.version_id}>
                  v{v.version_number} ({v.file_name})
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && <div className="upload-message error" style={{ marginTop: "14px" }}>{error}</div>}

        <div className="upload-actions" style={{ marginTop: "18px" }}>
          {selectedGroup?.versions?.length >= 2 && (
            <button
              type="button"
              className="secondary-button"
              onClick={() => runEvolutionComparison(selectedGroupId)}
              disabled={loading}
            >
              ✦ Full Evolution (All {selectedGroup.versions.length} versions)
            </button>
          )}

          <button
            type="button"
            className="primary-button"
            onClick={handleManualStoredCompare}
            disabled={!v1Id || !v2Id || loading}
          >
            {loading ? "Comparing with Gemini..." : "Compare Selected Versions"}
          </button>
        </div>
      </div>

      {evolutionResult && (
        <div className="content-card">
          <MarkdownReport
            content={evolutionResult.evolution_report}
            title={evolutionResult.document_name}
            subtitle={`Tracking changes across ${evolutionResult.total_versions} selected versions`}
            status="Analyzed"
          />
        </div>
      )}

      {comparisonResult && (
        <div className="content-card comparison-result-card">
          {/* Stats Bar */}
          <div className="comparison-stats-bar" style={{ gridTemplateColumns: "repeat(5, 1fr)" }}>
            <div className="comp-stat-card similarity">
              <span className="stat-label">Similarity</span>
              <strong className="stat-val">{stats?.similarity_score}%</strong>
            </div>
            <div className="comp-stat-card added">
              <span className="stat-label">Added Lines</span>
              <strong className="stat-val text-green">+{stats?.additions}</strong>
            </div>
            <div className="comp-stat-card deleted">
              <span className="stat-label">Deleted Lines</span>
              <strong className="stat-val text-red">-{stats?.deletions}</strong>
            </div>
            <div className="comp-stat-card modified">
              <span className="stat-label">Modified Lines</span>
              <strong className="stat-val text-amber">~{stats?.modifications}</strong>
            </div>
            <div className="comp-stat-card" style={{ background: "#f0fdf4" }}>
              <span className="stat-label">Image Status</span>
              <strong className="stat-val" style={{ fontSize: "14px", color: "#15803d" }}>
                {imageInfo ? `${imageInfo.v1_images} ➔ ${imageInfo.v2_images} (Δ ${imageInfo.image_diff >= 0 ? "+" : ""}${imageInfo.image_diff})` : "0 images"}
              </strong>
            </div>
          </div>

          <div className="comp-tabs">
            <button
              className={`comp-tab-btn ${activeTab === "diff" ? "active" : ""}`}
              onClick={() => setActiveTab("diff")}
            >
              Visual Diff Changes ({stats?.total_changes})
            </button>
            <button
              className={`comp-tab-btn ${activeTab === "ai-insights" ? "active" : ""}`}
              onClick={() => setActiveTab("ai-insights")}
            >
              ✦ AI Change Intelligence Report
            </button>
          </div>

          {activeTab === "diff" && (
            <div className="tab-pane">
              <DiffViewer
                diffLines={comparisonResult.diff_lines}
                file1Name={`${comparisonResult.v1_info?.file_name} (v${comparisonResult.v1_info?.version_number})`}
                file2Name={`${comparisonResult.v2_info?.file_name} (v${comparisonResult.v2_info?.version_number})`}
              />
            </div>
          )}

          {activeTab === "ai-insights" && (
            <div className="tab-pane ai-report-pane">
              <MarkdownReport
                content={comparisonResult.ai_explanation}
                title="Change & Risk Assessment"
                subtitle={`Comparing ${comparisonResult.v1_info?.file_name} (v${comparisonResult.v1_info?.version_number}) ➔ ${comparisonResult.v2_info?.file_name} (v${comparisonResult.v2_info?.version_number})`}
                status="Analyzed"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default CompareVersions;