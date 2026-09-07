import { useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import apiClient from "../services/api";
import "../styles/chat.css";

const DEFAULT_WELCOME = {
  role: "assistant",
  content:
    "Hello! I am **DocIntel AI**. Select a document group above to ask questions, explore version differences, identify risks, or request draft revisions.",
};

function AIChat({ currentUser }) {
  const [documentGroups, setDocumentGroups] = useState([]);
  const [selectedGroupId, setSelectedGroupId] = useState(() => {
    return localStorage.getItem("docintel_last_selected_group") || "";
  });

  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef(null);

  // Helper to load chat history for a specific group from localStorage
  const loadHistoryForGroup = (groupId) => {
    const key = `docintel_chat_history_${groupId || "general"}`;
    const saved = localStorage.getItem(key);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return [DEFAULT_WELCOME];
      }
    }
    return [DEFAULT_WELCOME];
  };

  // Helper to save chat history for a specific group
  const saveHistoryForGroup = (groupId, updatedMessages) => {
    const key = `docintel_chat_history_${groupId || "general"}`;
    localStorage.setItem(key, JSON.stringify(updatedMessages));
  };

  // 1. Fetch document groups from MySQL on mount
  useEffect(() => {
    const fetchGroups = async () => {
      try {
        const res = await apiClient.get("/documents/groups");
        const groups = res.data.groups || [];
        setDocumentGroups(groups);

        // If no group is selected yet, default to first available or saved
        let initialGid = selectedGroupId;
        if (!initialGid && groups.length > 0) {
          initialGid = String(groups[0].document_group_id);
          setSelectedGroupId(initialGid);
          localStorage.setItem("docintel_last_selected_group", initialGid);
        }

        setMessages(loadHistoryForGroup(initialGid));
      } catch (err) {
        console.error("Error loading groups for chat:", err);
      }
    };
    fetchGroups();
  }, []);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Handle document context switch
  const handleGroupChange = (newGid) => {
    setSelectedGroupId(newGid);
    localStorage.setItem("docintel_last_selected_group", newGid);

    // Load that document's specific conversation from localStorage
    const groupHistory = loadHistoryForGroup(newGid);
    setMessages(groupHistory);
  };

  const handleSendMessage = async (textToSend) => {
    const query = typeof textToSend === "string" ? textToSend : inputMessage;
    if (!query || !query.trim() || loading) return;

    const userMessage = { role: "user", content: query.trim() };
    const updatedHistory = [...messages, userMessage];

    setMessages(updatedHistory);
    saveHistoryForGroup(selectedGroupId, updatedHistory);
    setInputMessage("");
    setLoading(true);

    try {
      const res = await apiClient.post("/chat/ask", {
        message: userMessage.content,
        document_group_id: selectedGroupId ? Number(selectedGroupId) : null,
        chat_history: updatedHistory.map((m) => ({ role: m.role, content: m.content })),
      });

      const aiResponse = { role: "assistant", content: res.data.reply };
      const finalHistory = [...updatedHistory, aiResponse];
      setMessages(finalHistory);
      saveHistoryForGroup(selectedGroupId, finalHistory);
    } catch (err) {
      const errorMsg = {
        role: "assistant",
        content: `⚠️ **Error:** ${
          err.response?.data?.detail || "Failed to process question. Please verify your connection."
        }`,
      };
      const finalHistory = [...updatedHistory, errorMsg];
      setMessages(finalHistory);
      saveHistoryForGroup(selectedGroupId, finalHistory);
    } finally {
      setLoading(false);
    }
  };

  const clearCurrentChat = () => {
    const reset = [DEFAULT_WELCOME];
    setMessages(reset);
    saveHistoryForGroup(selectedGroupId, reset);
  };

  const selectedGroup = documentGroups.find(
    (g) => String(g.document_group_id) === String(selectedGroupId)
  );

  const suggestedPrompts = [
    "What are the most critical risks in this document?",
    "Summarize the key differences across versions.",
    "Draft a proposed update to strengthen security.",
    "List all financial, SLA, and penalty obligations.",
  ];

  return (
    <div className="chat-page">
      {/* Header Context Bar */}
      <div className="chat-header-card">
        <div className="chat-context-picker">
          <label>Document Context:</label>
          <select
            value={selectedGroupId}
            onChange={(e) => handleGroupChange(e.target.value)}
          >
            <option value="">-- General Knowledge (No Document Context) --</option>
            {documentGroups.map((g) => (
              <option key={g.document_group_id} value={g.document_group_id}>
                {g.group_name} ({g.versions?.length || 0} versions)
              </option>
            ))}
          </select>

          {selectedGroup && (
            <span className="version-badge" style={{ background: "#ecfdf5", color: "#059669" }}>
              ✓ {selectedGroup.versions?.length || 0} versions in context
            </span>
          )}
        </div>

        <button
          type="button"
          className="secondary-button"
          style={{ padding: "6px 12px", fontSize: "11px", color: "#ef4444" }}
          onClick={clearCurrentChat}
          title="Clear this conversation history"
        >
          Clear This Chat
        </button>
      </div>

      {/* Main Chat Conversation Area */}
      <div className="chat-messages-card">
        <div className="chat-messages-body">
          {messages.map((msg, index) => (
            <div key={index} className={`chat-message-row ${msg.role}`}>
              <div className={`chat-avatar ${msg.role === "user" ? "user-avatar" : "ai-avatar"}`}>
                {msg.role === "user" ? currentUser?.name?.[0]?.toUpperCase() || "R" : "✦"}
              </div>

              <div className="chat-bubble">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
              </div>
            </div>
          ))}

          {loading && (
            <div className="chat-message-row assistant">
              <div className="chat-avatar ai-avatar">✦</div>
              <div className="chat-bubble" style={{ color: "#6366f1", fontStyle: "italic" }}>
                DocIntel AI is analyzing document clauses and reasoning...
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggestion Chips */}
        <div className="chat-suggestions">
          <span style={{ fontSize: "11px", fontWeight: "700", color: "#64748b", alignSelf: "center", marginRight: "4px" }}>
            Suggested:
          </span>
          {suggestedPrompts.map((promptText, i) => (
            <button
              key={i}
              type="button"
              className="suggestion-chip"
              onClick={() => handleSendMessage(promptText)}
              disabled={loading}
            >
              {promptText}
            </button>
          ))}
        </div>

        {/* Message Input Box */}
        <form
          className="chat-input-wrapper"
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
        >
          <input
            type="text"
            placeholder={
              selectedGroup
                ? `Ask about "${selectedGroup.group_name}" or request draft clause edits...`
                : "Ask any document intelligence or comparison question..."
            }
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            disabled={loading}
          />

          <button
            type="submit"
            className="primary-button chat-send-btn"
            disabled={!inputMessage.trim() || loading}
          >
            {loading ? "Thinking..." : "Send"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AIChat;