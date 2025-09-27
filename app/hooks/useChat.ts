import { useState, useEffect, useRef, useCallback } from "react";
import { Socket } from "socket.io-client";
import { connectSocket, disconnectSocket } from "../utils/socket";
import { api } from "../utils/axios";
import type { Message } from "../types/chat";

interface UseChatSocketProps {
  sessionId: string;
  useStreaming: boolean;
}

export const useChatSocket = ({ sessionId, useStreaming }: UseChatSocketProps) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentBotMessage, setCurrentBotMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [sessions, setSessions] = useState<string[]>([]);

  const socketRef = useRef<Socket | null>(null);
  const currentSessionRef = useRef<string>(sessionId);

  /** Keep ref updated with the latest sessionId */
  useEffect(() => {
    currentSessionRef.current = sessionId;
  }, [sessionId]);

  /** Fetch all sessions */
  const fetchSessions = useCallback(async () => {
    try {
      const { data } = await api.get("/api/sessions");
      setSessions(data.sessions || []);
    } catch (err) {
      console.error("Failed to fetch sessions:", err);
    }
  }, []);

  /** Fetch chat history via REST for a session */
  const fetchHistoryREST = useCallback(async (sid: string) => {
    try {
      const { data } = await api.post("/api/chat/history", { sessionId: sid });
      if (sid === currentSessionRef.current) {
        setMessages(data.history || []);
        setCurrentBotMessage(null);
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  /** Setup socket listeners */
  useEffect(() => {
    if (!useStreaming) return;

    socketRef.current = connectSocket();
    const socket = socketRef.current;

    socket.on("bot_typing", ({ sessionId: sid }: { sessionId: string }) => {
      if (sid === currentSessionRef.current) setLoading(true);
    });

    socket.on("bot_reply", ({ sessionId: sid, char }: { sessionId: string; char: string }) => {
      if (sid === currentSessionRef.current) {
        setLoading(false);
        setCurrentBotMessage((prev) => (prev || "") + char);
      }
    });

    socket.on("chat_history", ({ sessionId: sid, history }: { sessionId: string; history: Message[] }) => {
      if (sid === currentSessionRef.current) {
        setMessages(history);
        setCurrentBotMessage(null);
        setLoading(false);
      }
    });

    socket.on("bot_done", ({ sessionId: sid }: { sessionId: string }) => {
      if (sid === currentSessionRef.current) setLoading(false);
    });

    socket.on("chat_cleared", ({ sessionId: sid }: { sessionId: string }) => {
      if (sid === currentSessionRef.current) {
        setMessages([]);
        setCurrentBotMessage(null);
        setLoading(false);
      }
    });

    return () => {
      socket.off("bot_typing");
      socket.off("bot_reply");
      socket.off("chat_history");
      socket.off("bot_done");
      socket.off("chat_cleared");
      disconnectSocket();
    };
  }, [useStreaming]);

  /** Fetch chat history whenever session changes */
  useEffect(() => {
    setMessages([]);
    setCurrentBotMessage(null);
    setLoading(false);

    if (useStreaming && socketRef.current) {
      socketRef.current.emit("get_history", sessionId);
    } else {
      fetchHistoryREST(sessionId);
    }
  }, [sessionId, useStreaming, fetchHistoryREST]);
  useEffect(()=>{
    fetchSessions();
  },[])

  /** Reset a session */
  const resetSession = useCallback(
    async (sid: string) => {
      if (useStreaming && socketRef.current) {
        socketRef.current.emit("clear_session", sid);
      } else {
        try {
          await api.post("/api/chat/clear", { sessionId: sid });
        } catch (err) {
          console.error(err);
        }
      }

      if (sid === currentSessionRef.current) {
        setMessages([]);
        setCurrentBotMessage(null);
      }

      fetchSessions();
    },
    [fetchSessions, useStreaming]
  );

  /** Send a message */
  const sendMessage = useCallback(
    async (message: string, sid: string) => {
      if (!message) return;
      fetchSessions();

      // Optimistically add user message only to correct session
      if (sid === currentSessionRef.current) {
        setMessages((prev) => [...prev, { sender: "user", message }]);
      }

      if (useStreaming && socketRef.current) {
        socketRef.current.emit("send_message", { sessionId: sid, message });
      } else {
        try {
          setLoading(true);
          const { data } = await api.post("/api/chat", { sessionId: sid, message });
          if (data.sessionId === currentSessionRef.current) {
            await fetchHistoryREST(data.sessionId);
          }
        } catch (err) {
          console.error(err);
        } finally {
          setLoading(false);
        }
      }
    },
    [useStreaming, fetchHistoryREST]
  );

  return {
    messages,
    currentBotMessage,
    loading,
    sessions,
    setSessions,
    resetSession,
    sendMessage,
    fetchHistoryREST,
  };
};
