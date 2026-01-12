export const getDateHeader = (timestamp) => {
    if (!timestamp) return null;

    try {
        const messageDate = new Date(timestamp);

        // Check if date is valid
        if (isNaN(messageDate.getTime())) {
            console.warn('Invalid timestamp:', timestamp);
            return null;
        }

        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        // Reset hours for accurate date comparison
        const messageDateOnly = new Date(messageDate);
        messageDateOnly.setHours(0, 0, 0, 0);

        const todayOnly = new Date(today);
        todayOnly.setHours(0, 0, 0, 0);

        const yesterdayOnly = new Date(yesterday);
        yesterdayOnly.setHours(0, 0, 0, 0);

        if (messageDateOnly.getTime() === todayOnly.getTime()) {
            return 'Today';
        } else if (messageDateOnly.getTime() === yesterdayOnly.getTime()) {
            return 'Yesterday';
        } else {
            // Format as "November 17"
            const options = { month: 'long', day: 'numeric' };
            return messageDate.toLocaleDateString('en-US', options);
        }
    } catch (error) {
        console.error('Error formatting date:', error);
        return null;
    }
};
/**
 * Check if date header should be shown between two messages
 */
export const shouldShowDateHeader = (currentMessage, previousMessage) => {
    if (!previousMessage) return true;

    const currentTimestamp = currentMessage.createdAt || currentMessage.timestamp;
    const previousTimestamp = previousMessage.createdAt || previousMessage.timestamp;

    if (!currentTimestamp || !previousTimestamp) return false;

    try {
        const currentDate = new Date(currentTimestamp);
        const previousDate = new Date(previousTimestamp);

        // Check if dates are valid
        if (isNaN(currentDate.getTime()) || isNaN(previousDate.getTime())) {
            return false;
        }

        currentDate.setHours(0, 0, 0, 0);
        previousDate.setHours(0, 0, 0, 0);

        return currentDate.getTime() !== previousDate.getTime();
    } catch (error) {
        console.error('Error comparing dates:', error);
        return false;
    }
};
/**
 * Group messages by date with date headers
 * Returns array with both date-header items and message items
 */
export const groupMessagesByDate = (messages) => {
    if (!messages || messages.length === 0) return [];

    const grouped = [];

    messages.forEach((message, index) => {
        const shouldShow = shouldShowDateHeader(message, messages[index - 1]);

        if (shouldShow) {
            const dateHeader = getDateHeader(message.createdAt || message.timestamp);

            // Only add date header if it's valid
            if (dateHeader) {
                grouped.push({
                    type: 'date-header',
                    date: dateHeader,
                    timestamp: message.createdAt || message.timestamp,
                    id: `date-${index}-${message.createdAt || message.timestamp}`
                });
            }
        }

        grouped.push({
            type: 'message',
            ...message
        });
    });

    return grouped;
};


/**
 * Format timestamp to relative time (e.g., "5m ago", "2h ago", "3d ago")
 */
export const getRelativeTime = (timestamp) => {
    if (!timestamp) return '';

    try {
        const messageDate = new Date(timestamp);

        // Check if date is valid
        if (isNaN(messageDate.getTime())) {
            console.warn('Invalid timestamp:', timestamp);
            return '';
        }

        const now = new Date();
        const diffInMs = now - messageDate;
        const diffInSeconds = Math.floor(diffInMs / 1000);
        const diffInMinutes = Math.floor(diffInSeconds / 60);
        const diffInHours = Math.floor(diffInMinutes / 60);
        const diffInDays = Math.floor(diffInHours / 24);
        const diffInWeeks = Math.floor(diffInDays / 7);
        const diffInMonths = Math.floor(diffInDays / 30);
        const diffInYears = Math.floor(diffInDays / 365);

        if (diffInSeconds < 60) {
            return 'Just now';
        } else if (diffInMinutes < 60) {
            return `${diffInMinutes}m`;
        } else if (diffInHours < 24) {
            return `${diffInHours}h`;
        } else if (diffInDays < 7) {
            return `${diffInDays}d`;
        } else if (diffInWeeks < 4) {
            return `${diffInWeeks}w`;
        } else if (diffInMonths < 12) {
            return `${diffInMonths}mo`;
        } else {
            return `${diffInYears}y`;
        }
    } catch (error) {
        console.error('Error formatting relative time:', error);
        return '';
    }
};
