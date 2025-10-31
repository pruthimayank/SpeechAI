import { useEffect, useRef, useState, useCallback } from "react";
import { getClientToken, getClientApiKey } from "@/lib/clientAuth";

// Get WebSocket URL - prioritize NEXT_PUBLIC_WS_URL, fallback to 8080 (Daphne default)
// NOTE: Daphne (WebSocket server) runs on port 8080, Django REST runs on port 8000
const getWebSocketUrl = () => {
  // Check if explicitly set
  const wsUrl = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8080";
  if (wsUrl && wsUrl.trim() !== '') {
    // console.log("🌐 Using NEXT_PUBLIC_WS_URL:", wsUrl);
    return wsUrl;
  }
  
  // Default to port 8080 for Daphne (separate from Django REST which is on 8000)
  // console.log("🌐 NEXT_PUBLIC_WS_URL not set, defaulting to ws://localhost:8080");
  return "ws://localhost:8080";
};

const WS_BASE_URL = getWebSocketUrl();
// console.log("🌐 WebSocket Base URL initialized to:", WS_BASE_URL);

export interface WebSocketMessage {
  type: string;
  [key: string]: any;
}

export interface UseWebSocketOptions {
  url: string;
  onMessage?: (data: WebSocketMessage) => void;
  onError?: (error: Event) => void;
  onOpen?: () => void;
  onClose?: () => void;
  autoConnect?: boolean;
}

export function useWebSocket(options: UseWebSocketOptions) {
  const { url, onMessage, onError, onOpen, onClose, autoConnect = true } = options;
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const keepAliveIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const isIntentionallyDisconnectingRef = useRef(false);
  const mountedRef = useRef(true);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const MAX_RECONNECT_ATTEMPTS = 5;
  const RECONNECT_DELAY = 3000; // 3 seconds
  const KEEPALIVE_INTERVAL = 30000; // 30 seconds

  // Store callbacks in refs to prevent dependency issues
  const callbacksRef = useRef({ onMessage, onError, onOpen, onClose });
  
  // Store url and autoConnect in refs for stable comparison
  const urlRef = useRef(url);
  const autoConnectRef = useRef(autoConnect);
  
  // Update callbacks ref when they change
  useEffect(() => {
    callbacksRef.current = { onMessage, onError, onOpen, onClose };
  }, [onMessage, onError, onOpen, onClose]);

  // Update url and autoConnect refs
  useEffect(() => {
    urlRef.current = url;
    autoConnectRef.current = autoConnect;
  }, [url, autoConnect]);

  const connect = useCallback(() => {
    // Don't connect if component is unmounted
    if (!mountedRef.current) {
      console.log("⚠️ Skipping connect - component unmounted");
      return;
    }
    
    // Don't connect if explicitly disconnected by user
    if (isIntentionallyDisconnectingRef.current) {
      console.log("⚠️ Skipping connect - intentionally disconnected (call disconnect() was made)");
      return;
    }
    
    // Clean up existing connection
    if (wsRef.current) {
      if (wsRef.current.readyState === WebSocket.OPEN || wsRef.current.readyState === WebSocket.CONNECTING) {
        console.log("⚠️ WebSocket already connecting or connected, skipping...");
        return;
      }
      try {
        wsRef.current.close();
      } catch (err) {
        console.error("Error closing existing connection:", err);
      }
    }

    // Clear any pending reconnect
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    try {
      // Get token and API key for initial connection (without validation)
      const initialToken = getClientToken();
      const initialApiKey = getClientApiKey();

      // Use ref for url to ensure we're using the latest value
      const currentUrl = urlRef.current || url;
      const fullUrl = `${WS_BASE_URL}${currentUrl}?token=${encodeURIComponent(initialToken || '')}${initialApiKey ? `&api_key=${encodeURIComponent(initialApiKey)}` : ''}`;
      
      // console.log("🔌 WebSocket Debug Info:");
      // console.log("  - WS_BASE_URL env:", process.env.NEXT_PUBLIC_WS_URL || "not set (using default: ws://localhost:8080)");
      // console.log("  - Base URL:", WS_BASE_URL);
      // console.log("  - Path:", currentUrl);
      // console.log("  - Full URL:", fullUrl.replace(initialToken || '', "[TOKEN_HIDDEN]").replace(initialApiKey || "", "[API_KEY_HIDDEN]"));
      // console.log("  - Initial token exists:", !!initialToken);
      // console.log("  - Initial API Key exists:", !!initialApiKey);
      // console.log("  - Mounted:", mountedRef.current);
      // console.log("  - Intentionally disconnected:", isIntentionallyDisconnectingRef.current);
      // console.log("  - Target port should be: 8080 (for Daphne)");
      
      // console.log("🔄 Creating WebSocket instance...");
      // console.log("  - Full URL (sanitized):", fullUrl.replace(initialToken || '', "[TOKEN]").replace(initialApiKey || "", "[API_KEY]"));
      
      let ws: WebSocket;
      try {
        ws = new WebSocket(fullUrl);
        // console.log("📝 WebSocket instance created, readyState:", ws.readyState);
      } catch (err) {
        console.error("❌ Failed to create WebSocket instance:", err);
        setError(`Failed to create WebSocket: ${err}`);
        return;
      }

      ws.onopen = (event) => {
        console.log("✅ WebSocket connected successfully");
        // console.log("  - Event:", event);
        // console.log("  - ReadyState:", ws.readyState);
        
        // Check token and API key when WebSocket opens
        const token = getClientToken();
        const apiKey = getClientApiKey();
        
        console.log("Initial token check on open:");
        console.log("  - Token exists:", !!token);
        console.log("  - API Key exists:", !!apiKey);
        
        if (!token) {
          const errorMsg = "No authentication token found. Please log in.";
          console.error("❌ WebSocket Error:", errorMsg);
          setError(errorMsg);
          ws.close(4001, "Missing authentication token");
          return;
        }
        
        setIsConnected(true);
        setError(null);
        reconnectAttemptsRef.current = 0; // Reset reconnect attempts on success
        // Always reset intentionally disconnected flag on successful connection
        // This ensures reconnection works even after cleanup
        isIntentionallyDisconnectingRef.current = false;
        
        // Start keepalive ping with token/API key check before each ping
        keepAliveIntervalRef.current = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            try {
              // Check token and API key before every ping
              const currentToken = getClientToken();
              const currentApiKey = getClientApiKey();
              
              // console.log("Token check before ping:");
              // console.log("  - Token exists:", !!currentToken);
              // console.log("  - API Key exists:", !!currentApiKey);
              
              if (!currentToken) {
                // console.error("❌ Token missing before ping, closing connection");
                setError("Authentication token expired. Please log in again.");
                ws.close(4001, "Missing authentication token");
                return;
              }
              if (!currentApiKey) {
                // console.error("❌ API Key missing before ping, closing connection");
                setError("API Key missing. Please check your API key.");
                ws.close(4002, "Missing API key");
                return;
              }
              
              // Send a ping message
              ws.send(JSON.stringify({ type: 'ping' }));
              console.log("🏓ping");
            } catch (err) {
              console.error("❌ Failed to send ping:", err);
            }
          }
        }, KEEPALIVE_INTERVAL);
        
        callbacksRef.current.onOpen?.();
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          // Handle pong responses (silently)
          if (data.type === 'pong') {
            console.log("🏓pong");
            return;
          }
          
          // console.log("📨 WebSocket message received:", data.type || "unknown");
          callbacksRef.current.onMessage?.(data);
        } catch (err) {
          console.error("❌ Failed to parse WebSocket message:", err);
          console.error("  - Raw data:", event.data);
        }
      };

      ws.onerror = (event) => {
        console.error("❌ WebSocket error event:", event);
        console.error("  - ReadyState:", ws.readyState);
        console.error("  - URL:", fullUrl.replace(initialToken || '', "[TOKEN_HIDDEN]").replace(initialApiKey || "", "[API_KEY_HIDDEN]"));
        console.error("  - Error details:", {
          type: event.type,
          target: event.target,
          timeStamp: event.timeStamp
        });
        
        // Stop keepalive on error
        if (keepAliveIntervalRef.current) {
          clearInterval(keepAliveIntervalRef.current);
          keepAliveIntervalRef.current = null;
        }
        
        // More descriptive error message based on ready state
        let errorMsg = "WebSocket connection error";
        if (ws.readyState === WebSocket.CLOSED) {
          errorMsg = "Connection failed. Check if server is running on the correct port (8080 for Daphne).";
        } else if (ws.readyState === WebSocket.CONNECTING) {
          errorMsg = "Connection attempt failed before establishing connection.";
        }
        
        setError(errorMsg);
        callbacksRef.current.onError?.(event);
      };

      ws.onclose = (event) => {
        // console.log("🔌 WebSocket closed:");
        // console.log("  - Code:", event.code);
        // console.log("  - Reason:", event.reason || "No reason provided");
        // console.log("  - Was clean:", event.wasClean);
        // console.log("  - Intentionally disconnected:", isIntentionallyDisconnectingRef.current);
        // console.log("  - URL:", fullUrl.replace(initialToken || '', "[TOKEN_HIDDEN]").replace(initialApiKey || "", "[API_KEY_HIDDEN]"));
        
        // Log specific close code meanings
        const closeCodeMeanings: Record<number, string> = {
          1000: "Normal closure",
          1001: "Going away",
          1002: "Protocol error",
          1003: "Unsupported data",
          1006: "Abnormal closure (no close frame)",
          4000: "Invalid query parameters",
          4001: "Missing authentication token",
          4003: "Authentication failed / Invalid token",
        };
        // console.log("  - Meaning:", closeCodeMeanings[event.code] || "Unknown code");
        
        // Stop keepalive
        if (keepAliveIntervalRef.current) {
          clearInterval(keepAliveIntervalRef.current);
          keepAliveIntervalRef.current = null;
        }
        
        setIsConnected(false);
        
        // Don't reconnect if component is unmounted
        // Only skip if explicitly disconnected via disconnect() call
        if (!mountedRef.current) {
          console.log("⚠️ Skipping reconnect - component unmounted");
          callbacksRef.current.onClose?.();
          return;
        }
        
        // If intentionally disconnected, don't auto-reconnect
        if (isIntentionallyDisconnectingRef.current) {
          console.log("⚠️ Skipping reconnect - intentionally disconnected by user");
          callbacksRef.current.onClose?.();
          return;
        }
        
        // Don't reconnect if it was a clean close (code 1000) or auth error (4001, 4003)
        if (event.code === 1000 || event.code === 4001 || event.code === 4003) {
          const errorMsg = event.code === 4001 || event.code === 4003 
            ? "Authentication failed. Please check your token and API key."
            : event.reason || "Connection closed normally";
          setError(errorMsg);
          callbacksRef.current.onClose?.();
          return;
        }
        
        // Auto-reconnect logic for unexpected disconnects
        if (reconnectAttemptsRef.current < MAX_RECONNECT_ATTEMPTS && autoConnect && mountedRef.current) {
          reconnectAttemptsRef.current += 1;
          const delay = RECONNECT_DELAY * reconnectAttemptsRef.current;
          console.log(`🔄 Attempting to reconnect in ${delay}ms (attempt ${reconnectAttemptsRef.current}/${MAX_RECONNECT_ATTEMPTS})...`);
          
          reconnectTimeoutRef.current = setTimeout(() => {
            if (mountedRef.current && !isIntentionallyDisconnectingRef.current) {
              connect();
            }
          }, delay);
        } else if (reconnectAttemptsRef.current >= MAX_RECONNECT_ATTEMPTS) {
          const errorMsg = `Connection failed after ${MAX_RECONNECT_ATTEMPTS} attempts. Please refresh the page.`;
          console.error("❌", errorMsg);
          setError(errorMsg);
        }
        
        callbacksRef.current.onClose?.();
      };

      wsRef.current = ws;
    } catch (err: any) {
      const errorMsg = `Failed to create WebSocket: ${err?.message || err}`;
      console.error("❌", errorMsg);
      setError(errorMsg);
      setIsConnected(false);
    }
  }, []); // No dependencies - use refs for url and autoConnect

  const resetIntentionalDisconnect = useCallback(() => {
    console.log("🔄 Resetting intentional disconnect flag...");
    isIntentionallyDisconnectingRef.current = false;
  }, []);

  const disconnect = useCallback(() => {
    console.log("🔌 Intentionally disconnecting WebSocket...");
    isIntentionallyDisconnectingRef.current = true;
    
    // Clear reconnect timeout
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    
    // Clear keepalive
    if (keepAliveIntervalRef.current) {
      clearInterval(keepAliveIntervalRef.current);
      keepAliveIntervalRef.current = null;
    }
    
    if (wsRef.current) {
      try {
        wsRef.current.close(1000, "Client disconnecting");
      } catch (err) {
        console.error("Error closing WebSocket:", err);
      }
      wsRef.current = null;
      setIsConnected(false);
      reconnectAttemptsRef.current = 0;
    }
  }, []);

  const send = useCallback((data: object) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      try {
        const jsonData = JSON.stringify(data);
        wsRef.current.send(jsonData);
        console.log("📤 WebSocket message sent:", data);
        return true;
      } catch (err) {
        console.error("❌ Failed to send WebSocket message:", err);
        return false;
      }
    } else {
      console.warn("⚠️ WebSocket not ready. State:", wsRef.current?.readyState);
      console.warn("  - OPEN =", WebSocket.OPEN);
      console.warn("  - CONNECTING =", WebSocket.CONNECTING);
      console.warn("  - CLOSING =", WebSocket.CLOSING);
      console.warn("  - CLOSED =", WebSocket.CLOSED);
      return false;
    }
  }, []);

  // Track component mount state and handle auto-connect
  useEffect(() => {
    mountedRef.current = true;
    // Reset intentionally disconnected flag on mount (allows reconnection)
    isIntentionallyDisconnectingRef.current = false;
    
    // Handle auto-connect
    if (autoConnectRef.current) {
      // Small delay to ensure component is fully mounted
      const timeout = setTimeout(() => {
        if (mountedRef.current && !isIntentionallyDisconnectingRef.current) {
          // Use the ref's current connect function
          connect();
        }
      }, 100);
      
      return () => {
        clearTimeout(timeout);
        mountedRef.current = false;
        // Don't set isIntentionallyDisconnectingRef during cleanup
        // This allows the connection to be cleaned up naturally and reconnect if needed
        // Clean up connection
        if (wsRef.current) {
          try {
            // Close with normal closure, but don't mark as intentional
            wsRef.current.close(1000, "Component cleanup");
          } catch (err) {
            // Ignore errors during cleanup
          }
          wsRef.current = null;
        }
        setIsConnected(false);
        if (keepAliveIntervalRef.current) {
          clearInterval(keepAliveIntervalRef.current);
          keepAliveIntervalRef.current = null;
        }
        if (reconnectTimeoutRef.current) {
          clearTimeout(reconnectTimeoutRef.current);
          reconnectTimeoutRef.current = null;
        }
      };
    }
    
    return () => {
      mountedRef.current = false;
      // Don't set isIntentionallyDisconnectingRef during cleanup
      // Clean up connection
      if (wsRef.current) {
        try {
          wsRef.current.close(1000, "Component cleanup");
        } catch (err) {
          // Ignore errors during cleanup
        }
        wsRef.current = null;
      }
      setIsConnected(false);
      if (keepAliveIntervalRef.current) {
        clearInterval(keepAliveIntervalRef.current);
        keepAliveIntervalRef.current = null;
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
    };
  }, []); // Empty deps - only run on mount/unmount

  return {
    isConnected,
    error,
    connect,
    disconnect,
    resetIntentionalDisconnect,
    send,
  };
}

