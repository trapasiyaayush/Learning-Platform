import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useSocket } from "./useSocket";
import { getDecryptedItem } from "../../utils/secureStorage";

export const useChat = (userName) => {
  const { isConnected, emit, on, off, connectSocket } = useSocket();
  const messagesEndRef = useRef(null);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  console.log("selectedUser: ", selectedUser);
  const [messageInput, setMessageInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentRoom, setCurrentRoom] = useState(null);
  console.log("currentRoom: ", currentRoom);
  const [messages, setMessages] = useState([]);
  const [isChatVisible, setIsChatVisible] = useState(false);
  const [unreadMessages, setUnreadMessages] = useState(new Set());
  const socketInitialized = useRef(false);

  const currentUserId = useMemo(() => getDecryptedItem("user"), []);
  console.log('currentUserId: ', currentUserId);
  const Role = useMemo(() => getDecryptedItem("role"), []);
  console.log('Role: ', Role);

  useEffect(() => {
    console.log("currentUserId initialized:", currentUserId);
  }, []); // Empty dependency array

  // Socket connection ensure
  useEffect(() => {
    const initializeSocket = async () => {
      if (socketInitialized.current) {
        return;
      }

      if (!isConnected && currentUserId && currentUserId !== "new-user") {
        try {
          await connectSocket();
          socketInitialized.current = true;
        } catch (error) {
          console.error("useChat: Socket connection failed:", error);
        }
      } else if (isConnected) {
        socketInitialized.current = true;
      }
    };

    initializeSocket();
  }, [isConnected, currentUserId, connectSocket]);

  // Fetch user list when component mounts and socket connects
  useEffect(() => {
    if (
      isConnected &&
      currentUserId &&
      currentUserId !== "new-user" &&
      !users.length
    ) {
      fetchUserList("");
    }
  }, [isConnected, currentUserId]);

  // Helper function to get initials
  const getInitials = useCallback((name) => {
    if (!name) return "U";
    const parts = name.split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  }, []);

  // Helper function to get random color
  const getRandomColor = useCallback(() => {
    const colors = ["#532076", "#0891B2", "#a462c7cd", "#0891b2"];
    return colors[Math.floor(Math.random() * colors.length)];
  }, []);

  // Helper function to format time
  const formatTime = useCallback((timestamp) => {
    const date = new Date(timestamp);
    const hours = date.getHours().toString().padStart(2, "0");
    const minutes = date.getMinutes().toString().padStart(2, "0");
    return `${hours}:${minutes}`;
  }, []);

  // Helper function to transform message data
  const transformMessageData = useCallback(
    (msg) => {
      let imageUrlArray = [];

      if (msg.imageUrl) {
        if (Array.isArray(msg.imageUrl)) {
          imageUrlArray = msg.imageUrl;
        } else if (typeof msg.imageUrl === "string") {
          imageUrlArray = [msg.imageUrl];
        }
      }
      return {
        id: msg._id,
        text: msg.message || "",
        imageUrl: imageUrlArray,
        time: formatTime(msg.createdAt),
        sent: String(msg.senderId) === String(currentUserId),
        senderId: msg.senderId,
        senderType: msg.senderType,
        createdAt: msg.createdAt,
        timestamp: msg.createdAt,
        deliveredTo: msg.deliveredTo || [],
        seenBy: msg.seenBy || [],
      };
    },
    [currentUserId, formatTime]
  );

  // Auto scroll to bottom when new messages arrive
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Function to fetch user list
  const fetchUserList = useCallback(
    (search = "") => {
      if (!isConnected) {
        console.log("Socket not connected, cannot fetch user list");
        return;
      }
      console.log("response: ", "");

      emit("get-user-list", { search }, (response) => {
        console.log("response: ", response);
        if (response && response.data) {
          const transformedUsers = response.data.map((user) => ({
            id: user._id || user.id,
            name: user.username || user.name,
            role: user.role || user.department || "USER",
            initials: getInitials(user.username || user.name),
            color: getRandomColor(),
            status: user.isActive ? "online" : "offline",
            lastMessage: user.lastMessage,
            lastMessageAt: user.lastMessageAt,
            roomId: user.roomId || null,
          }));
          setUsers(transformedUsers);
        }
      });
    },
    [isConnected, emit, getInitials, getRandomColor]
  );

  // Listen for user-list event from socket
  useEffect(() => {
    const handleUserList = (data) => {
      console.log("data: ", data);
      const userList = Array.isArray(data) ? data : data.data || [];
      if (userList && userList.length > 0) {
        const filteredUsers = userList.filter((u) => u._id !== currentUserId);
        const transformedUsers = filteredUsers.map((user) => ({
          id: user._id || user.id,
          name: user.username || user.name,
          role: user.department || user.department || "USER",
          initials: getInitials(user.username || user.name),
          color: getRandomColor(),
          status: user.isOnline ? "online" : "offline",
          lastMessage: user.lastMessage,
          lastMessageAt: user.lastMessageAt,
          roomId: user.roomId || null,
        }));
        setUsers(transformedUsers);
      }
    };

    const handleOnlineUsers = (data) => {
      const onlineUserIds = Array.isArray(data) ? data : data.data || [];

      setUsers((prevUsers) =>
        prevUsers.map((user) => ({
          ...user,
          status: onlineUserIds.includes(user.id) ? "online" : "offline",
        }))
      );
    };

    if (isConnected) {
      on("user-list", handleUserList);
      on("online-users", handleOnlineUsers);
    }

    return () => {
      off("user-list", handleUserList);
      off("online-users", handleOnlineUsers);
    };
  }, [on, off, isConnected, currentUserId, getInitials, getRandomColor]);

  // Listen for room-joined event
  useEffect(() => {
    const handleRoomJoined = (data) => {
      if (data && data.room) {
        setCurrentRoom(data.room);

        //! Room Id check here
        console.log(
          "data.room.securityCode === selectedUser.roomId: ",
          data.room.securityCode === selectedUser.roomId
        );
        if (data.room.securityCode) {
          emit(
            "get-messages",
            {
              roomCodeId: data.room.securityCode,
            },
            (response) => {
              console.log("response: ", response);
            }
          );
        }
      }
    };

    if (isConnected) {
      on("room-joined", handleRoomJoined);
    }

    return () => {
      off("room-joined", handleRoomJoined);
    };
  }, [on, off, isConnected, currentUserId, emit, transformMessageData]);

  // Listen for new messages (message-history event)
  useEffect(() => {
    const handleMessageHistory = (data) => {
      console.log("data: ", data);

      console.log(
        "data.roomCodeId === selectedUser.roomId: ",
        data.roomCodeId === selectedUser.roomId
      );
      if (data.roomCodeId === selectedUser.roomId) {
        if (Array.isArray(data.messages) && data.messages.length > 0) {
          const newMessages = data?.messages?.map(transformMessageData);
          // console.log('newMessages: ', newMessages[0].);

          setMessages((prevMessages) => {
            const existingIds = new Set(prevMessages.map((m) => m.id));
            const uniqueNewMessages = newMessages.filter(
              (m) => !existingIds.has(m.id)
            );

            data.messages.forEach((msg) => {
              const iAmReceiver =
                String(msg.senderId) !== String(currentUserId);

              if (iAmReceiver) {
                const notDelivered =
                  !msg.deliveredTo || !msg.deliveredTo.includes(currentUserId);

                if (notDelivered) {
                  emit("message-delivered", {
                    messageId: msg._id,
                    userId: currentUserId,
                  });
                }

                const isFromSelectedUser =
                  selectedUser &&
                  String(msg.senderId) === String(selectedUser.id);

                if (isFromSelectedUser) {
                  const notSeen =
                    !msg.seenBy || !msg.seenBy.includes(currentUserId);

                  if (notSeen) {
                    setUnreadMessages((prev) => new Set([...prev, msg._id]));
                    setTimeout(() => {
                      emit("message-seen", {
                        messageId: msg._id,
                        userId: currentUserId,
                      });

                      setUnreadMessages((prev) => {
                        const newSet = new Set(prev);
                        newSet.delete(msg._id);
                        return newSet;
                      });
                    }, 1000);
                  }
                }
              }
            });

            return [...prevMessages, ...uniqueNewMessages];
          });
        }
      }
    };

    //  {roomid : '' , data : []}
    if (isConnected) {
      on("message-history", handleMessageHistory);
    }

    return () => {
      off("message-history", handleMessageHistory);
    };
  }, [
    on,
    off,
    isConnected,
    currentUserId,
    emit,
    selectedUser,
    transformMessageData,
  ]);

  // Listen for message-seen-update event
  useEffect(() => {
    const handleMessageSeenUpdate = (data) => {
      if (data && data.messageId) {
        setUnreadMessages((prev) => {
          const newSet = new Set(prev);
          newSet.delete(data.messageId);
          return newSet;
        });

        setMessages((prevMessages) =>
          prevMessages.map((msg) =>
            msg.id === data.messageId
              ? { ...msg, seenBy: data.seenBy || [] }
              : msg
          )
        );
      }
    };

    if (isConnected) {
      on("message-seen-update", handleMessageSeenUpdate);
    }

    return () => {
      off("message-seen-update", handleMessageSeenUpdate);
    };
  }, [on, off, isConnected]);

  // Listen for message-sent event
  useEffect(() => {
    const handleMessageSent = (data) => {
      if (data && data._id) {
        emit("message-delivered", {
          messageId: data._id,
          userId: currentUserId,
        });
        const newMessage = transformMessageData(data);

        setMessages((prevMessages) => {
          const exists = prevMessages.some((m) => m.id === newMessage.id);
          if (exists) {
            return prevMessages;
          }
          return [...prevMessages, newMessage];
        });
      }
    };

    if (isConnected) {
      on("message-sent", handleMessageSent);
    }

    return () => {
      off("message-sent", handleMessageSent);
    };
  }, [on, off, isConnected, currentUserId, transformMessageData, emit]);

  // Listen for message-delivered-update event
  useEffect(() => {
    const handleDeliveredUpdate = (data) => {
      if (data && data.messageId) {
        setMessages((prevMessages) =>
          prevMessages.map((msg) =>
            msg.id === data.messageId
              ? {
                  ...msg,
                  deliveredTo: data.deliveredTo || [],
                }
              : msg
          )
        );
      }
    };

    if (isConnected) {
      on("message-delivered-update", handleDeliveredUpdate);
    }

    return () => {
      off("message-delivered-update", handleDeliveredUpdate);
    };
  }, [on, off, isConnected]);

  // Handle send message
  const handleSendMessage = useCallback(
    (customMessageData = null) => {
      const baseMessageData = customMessageData || {
        message: messageInput.trim(),
      };

      if (!baseMessageData.message && !baseMessageData.imageUrl) {
        console.error("Cannot send empty message");
        return;
      }

      if (!currentRoom || !currentRoom.securityCode) {
        console.error("Cannot send message: missing room data");
        return;
      }

      const messageData = {
        roomCodeId: currentRoom.securityCode,
        message: baseMessageData.message || "",
        senderId: currentUserId,
        senderType: Role === "employee" ? "user" : -1,
      };

      if (
        baseMessageData.imageUrl &&
        Array.isArray(baseMessageData.imageUrl) &&
        baseMessageData.imageUrl.length > 0
      ) {
        messageData.imageUrl = baseMessageData.imageUrl;
      }

      emit("send-message", messageData, (response) => {
        // Message sent
      });

      setMessageInput("");
    },
    [messageInput, currentRoom, currentUserId, Role, emit]
  );

  // Handle search input change
  const handleSearchChange = useCallback((e) => {
    setSearchQuery(e.target.value);
  }, []);

  // Handle search on Enter key
  const handleSearchKeyPress = useCallback(
    (e) => {
      if (e.key === "Enter") {
        fetchUserList(searchQuery);
      }
    },
    [searchQuery, fetchUserList]
  );

  // Effect to set initial selected user based on userName
  useEffect(() => {
    if (userName && users.length > 0) {
      const userFromState = users.find((user) => user.name === userName);
      if (userFromState) {
        handleUserClick(userFromState);
      }
    }
  }, [userName, users]);

  // Function to handle user click and join room
  const handleUserClick = useCallback(
    (user) => {
      setSelectedUser(user);
      setMessages([]);
      setIsChatVisible(true);

      if (!currentUserId) {
        console.error("User ID not found in localStorage");
        alert("Please login again");
        return;
      }

      const roomJoinData = {
        ownerId: currentUserId,
        ownerType: "manager",
        receiverId: user.id,
        receiverType: "employee",
      };

      emit("join-room", roomJoinData, (response) => {
        // Room joined
      });
    },
    [currentUserId, emit]
  );

  // Get status color
  const getStatusColor = useCallback((status) => {
    switch (status) {
      case "online":
        return "#10b981";
      case "away":
        return "#f59e0b";
      case "offline":
        return "#6b7280";
      default:
        return "#6b7280";
    }
  }, []);

  // Get status label
  const getStatusLabel = useCallback((status) => {
    switch (status) {
      case "online":
        return "Online";
      case "away":
        return "Away";
      case "offline":
        return "Offline";
      default:
        return "";
    }
  }, []);

  // Update selectedUser when users array changes
  useEffect(() => {
    if (selectedUser) {
      const updatedUser = users.find((user) => user.id === selectedUser.id);
      if (updatedUser) {
        setSelectedUser(updatedUser);
      }
    }
  }, [users, selectedUser?.id]);

  return {
    // States
    users,
    selectedUser,
    messageInput,
    searchQuery,
    messages,
    isConnected,
    messagesEndRef,
    unreadMessages,
    // Functions
    setMessageInput,
    handleSearchChange,
    handleSearchKeyPress,
    handleUserClick,
    handleSendMessage,
    getStatusColor,
    getStatusLabel,
  };
};
