"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  ReactNode,
} from "react";
import { io, Socket } from "socket.io-client";
import { toast } from "react-toastify";
import { getCookie } from "@/app/lib/cookies";
import { useAuth } from "@/app/lib/context/AuthContext";
import { useLanguage } from "@/app/contexts/LanguageContext";
import {
  getChatUnreadCountApi,
  type ChatErrorEvent,
  type UnreadCountEvent,
} from "@/app/lib/api/chat.api";

// Socket.IO is served by the API server; NEXT_PUBLIC_SOCKET_URL only needs
// setting if it is ever hosted elsewhere
const SOCKET_URL =
  process.env.NEXT_PUBLIC_SOCKET_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000";

// Handshake rejections that mean the stored token is no longer usable
const AUTH_FAILURE = /token expired|invalid token|user not found/i;

interface ChatContextProps {
  socket: Socket | null;
  connected: boolean;
  unreadTotal: number;
  setUnreadTotal: (count: number) => void;
  refreshUnread: () => Promise<void>;
}

const ChatContext = createContext<ChatContextProps | undefined>(undefined);

/**
 * One authenticated Socket.IO connection per donor/NGO dashboard session.
 * Mounted by the donor and NGO layouts, so leaving the dashboard (logout)
 * unmounts it and closes the socket.
 */
export const ChatProvider = ({ children }: { children: ReactNode }) => {
  const { logout } = useAuth();
  const { t } = useLanguage();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [unreadTotal, setUnreadTotal] = useState(0);

  // Latest callbacks without re-creating the socket on every render
  const logoutRef = useRef(logout);
  const tRef = useRef(t);
  useEffect(() => {
    logoutRef.current = logout;
    tRef.current = t;
  });

  const refreshUnread = useCallback(async () => {
    try {
      const res = await getChatUnreadCountApi();
      setUnreadTotal(res.data.count);
    } catch {
      // Badge is non-critical; keep the last known value
    }
  }, []);

  useEffect(() => {
    if (!getCookie("token")) return;

    const client = io(SOCKET_URL, {
      // Read the cookie on every (re)connect so a fresh login is picked up;
      // the token travels in the handshake body, never in the URL
      auth: (cb) => cb({ token: getCookie("token") }),
      transports: ["websocket", "polling"],
      reconnectionDelayMax: 10_000,
    });

    const endSession = () => {
      client.disconnect();
      toast.error(tRef.current("chat.error.sessionExpired"));
      logoutRef.current();
    };

    client.on("connect", () => {
      setConnected(true);
      // Catch up on anything missed while offline
      refreshUnread();
    });
    client.on("disconnect", () => setConnected(false));
    client.on("connect_error", (err) => {
      setConnected(false);
      // client.active is false when the server refused the handshake
      if (!client.active && AUTH_FAILURE.test(err.message)) endSession();
    });
    client.on("unread:count", (event: UnreadCountEvent) =>
      setUnreadTotal(event.total),
    );
    client.on("chat:error", (event: ChatErrorEvent) => {
      if (event.code === "TOKEN_EXPIRED") endSession();
    });

    setSocket(client);
    refreshUnread();

    return () => {
      client.removeAllListeners();
      client.disconnect();
      setSocket(null);
      setConnected(false);
    };
  }, [refreshUnread]);

  return (
    <ChatContext.Provider
      value={{ socket, connected, unreadTotal, setUnreadTotal, refreshUnread }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error("useChat must be used within a ChatProvider");
  }
  return context;
};
