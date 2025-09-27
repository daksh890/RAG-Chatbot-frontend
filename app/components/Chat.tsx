"use client";

import React, { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import { useChatSocket } from "../hooks/useChat";
import { api } from "../utils/axios";
import "./Chat.scss";

const Chat: React.FC = () => {
  const [input, setInput] = useState<string>("");
  const [useStreaming, setUseStreaming] = useState(true);
  const [sessionId, setSessionId] = useState<string>(crypto.randomUUID());

  const {
    messages,
    currentBotMessage,
    loading,
    sessions,
    setSessions,
    resetSession,
    sendMessage,
    fetchHistoryREST,
  } = useChatSocket({ sessionId, useStreaming });

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, currentBotMessage]);

  // Create a new session
  const createNewSession = async () => {
    try {
      const { data } = await api.post("/api/sessions"); // backend creates session
      const newSessionId = data.sessionId;
      setSessionId(newSessionId);
      setSessions((prev) => [newSessionId, ...prev]);
    } catch (err) {
      console.error("Failed to create new session:", err);
    }
  };

  // Switch to an existing session
  const switchSession = (sid: string) => {
    if (sid === sessionId) return;
    setSessionId(sid);
  };

  // Send message handler
  const handleSend = () => {
    if (!input.trim()) return;
    sendMessage(input, sessionId);
    setInput("");
  };

  return (
    <div className="chatgpt-container">
      {/* Side Panel */}
      <div className="side-panel">
        <div className="session-header">
          <h3>RAG Powered News Chat Bot</h3>
        </div>
        <button className="new-chat-btn" onClick={createNewSession}>
          + New Chat
        </button>
        <ul className="session-list">
          {sessions.map((sid) => (
            <li
              key={sid}
              className={`session-item ${sid === sessionId ? "active" : ""}`}
              onClick={() => switchSession(sid)}
            >
              {sid.slice(0, 20)}...
            </li>
          ))}
        </ul>
      </div>

      {/* Chat Area */}
      <div className="chat-area">
        <div className="messages">
          {messages.map((msg, index) => (
            <div key={index} className={`message ${msg.sender}`}>
              <ReactMarkdown>{msg.message}</ReactMarkdown>
            </div>
          ))}
          <div ref={messagesEndRef} />
          {loading && <div className="message bot loading">Response loading...</div>}
          {!loading && currentBotMessage && (
            <div className="message bot">
              <ReactMarkdown>{currentBotMessage}</ReactMarkdown>
            </div>
          )}
        </div>

        {/* Input Box */}
        <div className="input-box">
          <input
            type="text"
            placeholder="Type a message..."
            value={input}
            disabled={loading}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSend();
            }}
          />
          <button onClick={handleSend} disabled={loading}>Send</button>

          <label className="streaming-toggle">
            <input
              type="checkbox"
              checked={useStreaming}
              onChange={() => {setUseStreaming(!useStreaming), fetchHistoryREST(sessionId)}}
            />
            Streaming
          </label>

          <button onClick={() => resetSession(sessionId)}>Clear</button>
        </div>
      </div>
    </div>
  );
};

export default Chat;
