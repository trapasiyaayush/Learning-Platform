 import { useEffect, useState, useRef } from "react";
import io from "socket.io-client";
import { getDecryptedItem } from "../../utils/secureStorage";

const socketUrl = import.meta.env.VITE_SOCKET_URL;

export const useSocket = () => {
  const [isConnected, setIsConnected] = useState(false);

  const socketRef = useRef(null);
  const userOnlineEmittedRef = useRef(false);
  const connectPromiseRef = useRef(null);

  const connectSocket = (autoEmitUserOnline = false) => {
    if (socketRef.current?.connected) {
      setIsConnected(true);

      if (autoEmitUserOnline && !userOnlineEmittedRef.current) {
        emitUserOnline();
      }

      return Promise.resolve(socketRef.current);
    }

    if (connectPromiseRef.current) {
      return connectPromiseRef.current;
    }

    connectPromiseRef.current = new Promise((resolve, reject) => {
      const userId = getDecryptedItem("user");

      if (!userId || userId === "new-user") {
        console.warn("❗ Cannot connect socket — no valid user");
        connectPromiseRef.current = null;
        return reject("NO_USER");
      }

      console.log("🧠 Creating new socket connection...");

      socketRef.current = io(socketUrl, {
        transports: ["websocket"],
        reconnection: true,
        autoConnect: true,
        timeout: 10000,
      });

  
      socketRef.current.on("connect", () => {
        console.log("✅ Socket connected:", socketRef.current.id);
        setIsConnected(true);
        connectPromiseRef.current = null;

        if (autoEmitUserOnline && !userOnlineEmittedRef.current) {
          emitUserOnline();
        }

        resolve(socketRef.current);
      });

      // ===== DISCONNECTED =====
      socketRef.current.on("disconnect", (reason) => {
        console.log("❌ Socket disconnected:", reason);
        setIsConnected(false);
      });

      // ===== RECONNECT SUCCESS =====
      socketRef.current.on("reconnect", () => {
        console.log("🔄 Reconnected successfully");
        setIsConnected(true);
        reEmitUserOnlineIfNeeded();
      });

      // ===== RECONNECT FAILED =====
      socketRef.current.on("connect_error", (error) => {
        console.error("🚫 Connection failed:", error);
        connectPromiseRef.current = null;
        setIsConnected(false);
        reject(error);
      });
    });

    return connectPromiseRef.current;
  };

  const emitUserOnline = () => {
    const userId = getDecryptedItem("user");

    if (!socketRef.current?.connected) return;
    if (!userId || userId === "new-user") return;

    if (!userOnlineEmittedRef.current) {
      console.log("🚀 Emitting user-online:", userId);
      socketRef.current.emit("user-online", { userId });
      userOnlineEmittedRef.current = true;
    }
  };


  const reEmitUserOnlineIfNeeded = () => {
    if (!userOnlineEmittedRef.current) return;
    emitUserOnline();
  };

  const disconnectSocket = () => {
    const userId = getDecryptedItem("user");

    if (socketRef.current) {
      if (socketRef.current.connected && userId && userId !== "new-user") {
        socketRef.current.emit("user-offline", { userId });
      }

      socketRef.current.disconnect();
      socketRef.current = null;
      userOnlineEmittedRef.current = false;
      connectPromiseRef.current = null;
      setIsConnected(false);

      console.log("🧹 Socket cleanup completed");
    }
  };

  useEffect(() => {
    const userId = getDecryptedItem("user");

    if (!userId || userId === "new-user") {
      console.log("⚠️ User not logged — no socket");
      return;
    }

    console.log("🔄 Socket init on mount...");
    connectSocket(true);

    // On refresh/unload
    const handleUnload = () => {
      if (socketRef.current?.connected) {
        socketRef.current.emit("user-offline", { userId });
      }
    };

    window.addEventListener("beforeunload", handleUnload);

    return () => {
      window.removeEventListener("beforeunload", handleUnload);
      console.log("♻️ useSocket cleanup — keeping socket active");
    };
  }, []);

  const emit = (event, data, callback) => {
    if (socketRef.current?.connected) {
      callback
        ? socketRef.current.emit(event, data, callback)
        : socketRef.current.emit(event, data);
    } else {
      console.log("⚠️ Socket not connected — reconnecting");
      connectSocket().then(() => emit(event, data, callback));
    }
  };

  const on = (event, handler) => {
    socketRef.current?.on(event, handler);
  };

  const off = (event, handler) => {
    handler
      ? socketRef.current?.off(event, handler)
      : socketRef.current?.off(event);
  };

  return {
    socket: socketRef.current,
    isConnected,
    connectSocket,
    disconnectSocket,
    emitUserOnline,
    emit,
    on,
    off,
  };
};
