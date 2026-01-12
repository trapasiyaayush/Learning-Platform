import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useChat } from './useChat';
import styles from './ChatApp.module.css';
import EmojiPicker from 'emoji-picker-react';
import toast from 'react-hot-toast';
import FileUploadModal from './FileUploadModal';
import MessageMedia from './MessageMedia';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import {
    InfoIcon,
    MoreVerticalIcon,
    PaperclipIcon,
    SearchIcon,
    SendIcon,
    SmileIcon,
    SingleTick,
    DoubleTick
} from './SvgIcon';
import axiosInstance from '../../api/axiosInstance';
import { groupMessagesByDate, getRelativeTime } from './chatDateUtils';
const baseUrl = import.meta.env.VITE_REACT_API_URL;

const Chats = () => {
    const location = useLocation();
    const userName = location.state?.userName;

    const {
        users,
        selectedUser,
        messageInput,
        searchQuery,
        messages,
        isConnected,
        messagesEndRef,
        unreadMessages,
        setMessageInput,
        handleSearchChange,
        handleSearchKeyPress,
        handleUserClick,
        handleSendMessage,
        getStatusColor,
        getStatusLabel
    } = useChat(userName);

    // Emoji picker state
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const emojiPickerRef = useRef(null);

    // File upload states
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [filePreviews, setFilePreviews] = useState([]);
    const [showFileModal, setShowFileModal] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadedFileUrls, setUploadedFileUrls] = useState([]);
    const fileInputRef = useRef(null);

    // Close emoji picker when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target)) {
                setShowEmojiPicker(false);
            }
        };

        if (showEmojiPicker) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [showEmojiPicker]);

    // Handle emoji click
    const onEmojiClick = (emojiObject) => {
        setMessageInput(prevInput => prevInput + emojiObject.emoji);
    };

    // Toggle emoji picker
    const toggleEmojiPicker = () => {
        setShowEmojiPicker(prev => !prev);
    };

    // Handle multiple file selection
    const handleFileSelect = (event) => {
        const files = Array.from(event.target.files);
        if (files.length === 0) return;

        setSelectedFiles(files);

        // Create previews for all files
        const previews = files.map(file => {
            const fileType = file.type.split('/')[0];

            if (fileType === 'image') {
                return new Promise((resolve) => {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                        resolve({
                            type: 'image',
                            url: reader.result,
                            name: file.name
                        });
                    };
                    reader.readAsDataURL(file);
                });
            } else if (fileType === 'video') {
                const videoUrl = URL.createObjectURL(file);
                return Promise.resolve({
                    type: 'video',
                    url: videoUrl,
                    name: file.name
                });
            } else if (file.type === 'application/pdf') {
                return Promise.resolve({
                    type: 'pdf',
                    name: file.name,
                    size: file.size
                });
            } else {
                return Promise.resolve({
                    type: 'other',
                    name: file.name,
                    size: file.size,
                    mimeType: file.type
                });
            }
        });

        Promise.all(previews).then(results => {
            setFilePreviews(results);
            setShowFileModal(true);
        });
    };

    // Handle adding more files to existing selection 
    const handleAddMoreFiles = (newFiles) => {
        const allFiles = [...selectedFiles, ...newFiles];
        setSelectedFiles(allFiles);
        const newPreviews = newFiles.map(file => {
            const fileType = file.type.split('/')[0];

            if (fileType === 'image') {
                return new Promise((resolve) => {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                        resolve({
                            type: 'image',
                            url: reader.result,
                            name: file.name
                        });
                    };
                    reader.readAsDataURL(file);
                });
            } else if (fileType === 'video') {
                const videoUrl = URL.createObjectURL(file);
                return Promise.resolve({
                    type: 'video',
                    url: videoUrl,
                    name: file.name
                });
            } else if (file.type === 'application/pdf') {
                return Promise.resolve({
                    type: 'pdf',
                    name: file.name,
                    size: file.size
                });
            } else {
                return Promise.resolve({
                    type: 'other',
                    name: file.name,
                    size: file.size,
                    mimeType: file.type
                });
            }
        });

        // Add new previews to existing ones
        Promise.all(newPreviews).then(results => {
            setFilePreviews([...filePreviews, ...results]);
        });
    };

    // Handle file upload
    const handleFileUpload = async () => {
        if (selectedFiles.length === 0) return;

        setIsUploading(true);

        try {
            const formData = new FormData();

            // Append all files
            selectedFiles.forEach(file => {
                formData.append('files', file);
            });

            formData.append('placeName', 'chatImages');

            const response = await axiosInstance.post(`${baseUrl}/media/upload`, formData);

            if (response.data && response.data.data) {
                // Store the uploaded file URLs array
                setUploadedFileUrls(response.data.data);

                toast.success(`${selectedFiles.length} file(s) uploaded successfully!`);

                // Close modal and reset file states
                setShowFileModal(false);
                setSelectedFiles([]);
                setFilePreviews([]);

                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
            }
        } catch (error) {
            console.error('Upload error:', error);
            toast.error('Failed to upload files. Please try again.');
        } finally {
            setIsUploading(false);
        }
    };

    // Remove a specific file from preview
    const removeFileFromPreview = (index) => {
        setSelectedFiles(prev => prev.filter((_, i) => i !== index));
        setFilePreviews(prev => prev.filter((_, i) => i !== index));
    };

    // Close file modal
    const closeFileModal = () => {
        setShowFileModal(false);
        setSelectedFiles([]);
        setFilePreviews([]);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    // Modified handleSendMessage to include uploadedFileUrls
    const handleSendMessageWithFiles = () => {
        const messageData = {
            message: messageInput.trim()
        };

        // Only add imageUrl if there are uploaded files
        if (uploadedFileUrls.length > 0) {
            messageData.imageUrl = uploadedFileUrls;
        }

        // Call the original handleSendMessage with modified data
        handleSendMessage(messageData);

        // Clear uploaded file URLs after sending
        setUploadedFileUrls([]);
    };

    // Show loading or empty state when no users
    if (users.length === 0) {
        return (
            <div className={styles.chatContainer}>
                <PanelGroup direction="horizontal">
                    <Panel defaultSize={5} minSize={20} maxSize={50}>
                        <div className={styles.sidebar}>
                            <div className={styles.sidebarHeader}>
                                <div className={styles.sidebarHeaderTop}>
                                    <h1 className={styles.inboxTitle}>Inbox</h1>
                                    <button className={styles.iconButton}>
                                        <MoreVerticalIcon />
                                    </button>
                                </div>
                                <div className={styles.searchContainer}>
                                    <div className={styles.searchIcon}>
                                        <SearchIcon />
                                    </div>
                                    <input
                                        type="text"
                                        placeholder="Search"
                                        className={styles.searchInput}
                                        value={searchQuery}
                                        onChange={handleSearchChange}
                                        onKeyPress={handleSearchKeyPress}
                                    />
                                </div>
                            </div>
                            <div className={styles.userList}>
                                <div style={{ padding: '20px', textAlign: 'center', color: '#6b7280' }}>
                                    {isConnected ? 'Search for users...' : 'Connecting...'}
                                </div>
                            </div>
                        </div>
                    </Panel>

                    <PanelResizeHandle className={styles.resizer} />

                    <Panel>
                        <div className={styles.chatArea}>
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                height: '100%',
                                color: '#6b7280',
                                fontSize: '18px'
                            }}>
                                Select a user to start chatting
                            </div>
                        </div>
                    </Panel>
                </PanelGroup>
            </div>
        );
    }

    return (
        <div className={styles.chatContainer}>
            <div className={styles.mainarea}>
                <div className={styles.mainContainer}>
                    <PanelGroup direction="horizontal">
                        {/* Sidebar Panel */}
                        <Panel defaultSize={30} minSize={20} maxSize={50}>
                            <div className={styles.sidebar}>
                                {/* Sidebar Header */}
                                <div className={styles.sidebarHeader}>
                                    <div className={styles.sidebarHeaderTop}>
                                        <h1 className={styles.inboxTitle}>Inbox</h1>
                                        <button className={styles.iconButton}>
                                            <MoreVerticalIcon />
                                        </button>
                                    </div>

                                    {/* Search */}
                                    <div className={styles.searchContainer}>
                                        <div className={styles.searchIcon}>
                                            <SearchIcon />
                                        </div>
                                        <input
                                            type="text"
                                            placeholder="Search"
                                            className={styles.searchInput}
                                            value={searchQuery}
                                            onChange={handleSearchChange}
                                            onKeyPress={handleSearchKeyPress}
                                        />
                                    </div>
                                </div>
                                {/* User List */}
                                <div className={styles.userList}>
                                    {users.map((user) => (
                                        <div
                                            key={user.id}
                                            onClick={() => handleUserClick(user)}
                                            className={`${styles.userItem} ${selectedUser?.id === user.id ? styles.userItemActive : ''}`}
                                        >
                                            <div className={styles.avatarWrapper}>
                                                <div
                                                    className={styles.avatar}
                                                    style={{ backgroundColor: user.color }}
                                                >
                                                    {user.initials}
                                                </div>
                                                <div
                                                    className={styles.statusDot}
                                                    style={{ backgroundColor: getStatusColor(user.status) }}
                                                />
                                            </div>

                                            <div className={styles.userInfo}>
                                                <div className={styles.userHeaderWrapper}>
                                                    <div className={styles.userHeader}>
                                                        <h3 className={styles.userName}>{user.name}</h3>
                                                        <p className={styles.userRole}>{user.role}</p>
                                                    </div>
                                                    <div>
                                                        <p className={styles.lastMessage}>
                                                            {user.lastMessageAt ? getRelativeTime(user.lastMessageAt) : ''}
                                                        </p>
                                                    </div>
                                                </div>
                                                <p className={styles.lastMessage}>{user.lastMessage}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </Panel>

                        {/* Resize Handle */}
                        <PanelResizeHandle className={styles.resizer} />
                        {/* Chat Area Panel */}
                        <Panel>
                            {selectedUser ? (
                                <div className={styles.chatArea}>
                                    {/* Chat Header */}
                                    <div className={styles.chatHeader}>
                                        <div className={styles.chatHeaderLeft}>
                                            <div className={styles.avatarWrapper}>
                                                <div
                                                    className={styles.avatar}
                                                    style={{ backgroundColor: selectedUser.color }}
                                                >
                                                    {selectedUser.initials}
                                                </div>
                                                <div
                                                    className={styles.statusDot}
                                                    style={{ backgroundColor: getStatusColor(selectedUser.status) }}
                                                />
                                            </div>
                                            <div>
                                                <div className={styles.chatHeaderName}>
                                                    <h3>{selectedUser.name}</h3>
                                                    <span className={styles.statusBadge}
                                                        style={{
                                                            backgroundColor: selectedUser.status === 'online' ? '#dcfce7' :
                                                                selectedUser.status === 'away' ? '#fef9c2' : '#f6f3f4',
                                                            color: selectedUser.status === 'online' ? '#008236' :
                                                                selectedUser.status === 'away' ? '#a65f00' : '#364153'
                                                        }}
                                                    >
                                                        {getStatusLabel(selectedUser.status)}
                                                    </span>
                                                </div>
                                                <p className={styles.chatHeaderRole}>
                                                    {selectedUser.role}
                                                </p>
                                            </div>
                                        </div>

                                        <div className={styles.chatHeaderActions}>
                                            <button className={styles.iconButton}>
                                                <InfoIcon />
                                            </button>
                                            <button className={styles.iconButton}>
                                                <MoreVerticalIcon />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Messages */}
                                    <div className={styles.messagesArea}>
                                        {messages && messages.length > 0 ? (
                                            <>
                                                {groupMessagesByDate(messages).map((item, index) => {
                                                    // Render date header
                                                    if (item.type === 'date-header') {
                                                        return (
                                                            <div
                                                                key={`date-${index}`}
                                                                className={styles.dateLabelContainer}
                                                            >
                                                                <div
                                                                    className={styles.dateLabel}>
                                                                    {item.date}
                                                                </div>
                                                            </div>
                                                        );
                                                    }

                                                    // Render message
                                                    const message = item;
                                                    const isFirstUnread = unreadMessages.has(message.id) &&
                                                        !message.sent &&
                                                        Array.from(unreadMessages)[0] === message.id;

                                                    return (
                                                        <div key={message.id}>
                                                            {isFirstUnread && (
                                                                <div className={styles.newMessageBadge}>
                                                                    <div className={styles.newMessageLine}></div>
                                                                    <span className={styles.newMessageText}>New Message</span>
                                                                    <div className={styles.newMessageLine}></div>
                                                                </div>
                                                            )}
                                                            <div className={`${styles.messageRow} ${message.sent ? styles.messageRowSent : ''}`}>
                                                                <div className={styles.messageWrapper}>
                                                                    <div className={`${styles.messageBubble} ${message.sent ? styles.messageBubbleSent : styles.messageBubbleReceived}`}>
                                                                        {/* Display Media Files */}
                                                                        <MessageMedia
                                                                            imageUrl={message.imageUrl}
                                                                            sent={message.sent}
                                                                        />

                                                                        {/* Display Text Message */}
                                                                        {message.text && (
                                                                            <p className={`${styles.messageText} ${message.imageUrl?.length > 0 ? styles.messageTextWithMedia : ''}`}>
                                                                                {message.text}
                                                                            </p>
                                                                        )}
                                                                    </div>
                                                                    <div className={`${styles.messageTime} ${message.sent ? styles.messageTimeSent : ''}`}>
                                                                        <span>{message.time}</span>
                                                                        {message.sent && (() => {
                                                                            const receiverId = selectedUser?.id;
                                                                            const isSeen = message.seenBy?.includes(receiverId);
                                                                            const isDelivered = message.deliveredTo?.includes(receiverId);

                                                                            let statusIcon = "⏱";
                                                                            let statusColor = "#6b7280";

                                                                            if (isSeen) {
                                                                                statusIcon = <DoubleTick />;
                                                                                statusColor = "#0891B2";
                                                                            } else if (isDelivered) {
                                                                                statusIcon = <DoubleTick />;
                                                                                statusColor = "#6b7280";
                                                                            } else {
                                                                                statusIcon = <SingleTick />;
                                                                                statusColor = "#6b7280";
                                                                            }

                                                                            return (
                                                                                <span style={{
                                                                                    color: statusColor,
                                                                                    fontSize: '14px',
                                                                                    marginLeft: '4px'
                                                                                }}>
                                                                                    {statusIcon}
                                                                                </span>
                                                                            );
                                                                        })()}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                                <div ref={messagesEndRef} />
                                            </>
                                        ) : (
                                            <div style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                height: '100%',
                                                color: '#6b7280'
                                            }}>
                                                No messages yet. <br />
                                                Start the conversation!
                                            </div>
                                        )}
                                    </div>

                                    {/* Message Input */}
                                    <div className={styles.messageInputArea}>
                                        {/* Show uploaded files indicator */}
                                        {uploadedFileUrls.length > 0 && (
                                            <div style={{
                                                padding: '8px 16px',
                                                backgroundColor: '#f0fdf4',
                                                borderRadius: '8px',
                                                marginBottom: '8px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'space-between'
                                            }}>
                                                <span style={{ color: '#16a34a', fontSize: '14px' }}>
                                                    {uploadedFileUrls.length} file(s) ready to send
                                                </span>
                                                <button
                                                    onClick={() => setUploadedFileUrls([])}
                                                    style={{
                                                        background: 'none',
                                                        border: 'none',
                                                        color: '#dc2626',
                                                        cursor: 'pointer',
                                                        fontSize: '14px'
                                                    }}
                                                >
                                                    Clear
                                                </button>
                                            </div>
                                        )}

                                        <div className={styles.messageInputContainer}>
                                            <input
                                                type="file"
                                                ref={fileInputRef}
                                                onChange={handleFileSelect}
                                                style={{ display: 'none' }}
                                                accept="image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx"
                                                multiple
                                            />
                                            <button
                                                className={styles.iconButtons}
                                                onClick={() => fileInputRef.current?.click()}
                                            >
                                                <PaperclipIcon />
                                            </button>
                                            <div className={styles.inputWithIcon}>
                                                <textarea
                                                    value={messageInput}
                                                    onChange={(e) => setMessageInput(e.target.value)}
                                                    onKeyPress={(e) => {
                                                        if (e.key === 'Enter' && !e.shiftKey) {
                                                            e.preventDefault();
                                                            handleSendMessageWithFiles();
                                                        }
                                                    }}
                                                    placeholder="Write a message..."
                                                    className={styles.messageInput}
                                                    rows={1}
                                                    style={{
                                                        minHeight: '36px',
                                                        maxHeight: '120px',
                                                        resize: 'none',
                                                        overflowY: 'auto',
                                                        scrollbarWidth: 'none',
                                                        msOverflowStyle: 'none'
                                                    }}
                                                />

                                                <div ref={emojiPickerRef}>
                                                    <button
                                                        className={styles.emojiButton}
                                                        onClick={toggleEmojiPicker}
                                                        type="button"
                                                    >
                                                        <SmileIcon />
                                                    </button>

                                                    {showEmojiPicker && (
                                                        <div style={{
                                                            position: 'absolute',
                                                            bottom: '50px',
                                                            right: '0',
                                                            zIndex: 1000
                                                        }}>
                                                            <EmojiPicker
                                                                onEmojiClick={onEmojiClick}
                                                                width={350}
                                                                height={450}
                                                                searchDisabled={false}
                                                                skinTonesDisabled={false}
                                                                previewConfig={{
                                                                    showPreview: false
                                                                }}
                                                            />
                                                        </div>
                                                    )}
                                                </div>
                                            </div>  
                                            <button
                                                onClick={handleSendMessageWithFiles}
                                                disabled={!messageInput.trim() && uploadedFileUrls.length === 0}
                                                className={`${styles.sendButton} ${(messageInput.trim() || uploadedFileUrls.length > 0) ? styles.sendButtonActive : styles.sendButtonDisabled}`}
                                            >
                                                <SendIcon />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className={styles.chatArea}>
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        height: '100%',
                                        color: '#6b7280',
                                        fontSize: '18px'
                                    }}>
                                        Select a user to start chatting
                                    </div>
                                </div>
                            )}
                        </Panel>
                    </PanelGroup>

                    {/* File Upload Modal */}
                    <FileUploadModal
                        showFileModal={showFileModal}
                        filePreviews={filePreviews}
                        isUploading={isUploading}
                        selectedFiles={selectedFiles}
                        onClose={closeFileModal}
                        onUpload={handleFileUpload}
                        onRemoveFile={removeFileFromPreview}
                        onAddMoreFiles={handleAddMoreFiles}
                    />
                </div>
            </div>
        </div>
    );
};

export default Chats;