import { Fragment, useEffect, useRef } from 'react';
import { useChat } from '../context/ChatContext';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';
import useAutoScroll from '../hooks/useAutoScroll';
import { formatDayLabel, formatMessageTime, isSameCalendarDay } from '../utils/formatTime';

const ChatWindow = () => {
  const { activeChat, getOtherParticipant, isTyping, currentUser, markMessagesAsSeen } =
    useChat();
  const otherUser = activeChat ? getOtherParticipant(activeChat) : null;
  const messagesEndRef = useRef(null);
  const { scrollToBottom } = useAutoScroll(messagesEndRef, [activeChat?.messages]);
  const orderedMessages = activeChat
    ? [...activeChat.messages].sort((leftMessage, rightMessage) => {
        const leftTime = new Date(leftMessage.time).getTime();
        const rightTime = new Date(rightMessage.time).getTime();

        if (leftTime === rightTime) {
          return leftMessage.id - rightMessage.id;
        }

        return leftTime - rightTime;
      })
    : [];
  const lastMessage = orderedMessages.at(-1) || null;

  useEffect(() => {
    if (activeChat) {
      markMessagesAsSeen(activeChat.id);
    }
    scrollToBottom();
  }, [activeChat?.id, activeChat?.messages, markMessagesAsSeen, scrollToBottom]);

  if (!activeChat || !otherUser) {
    return null;
  }

  return (
    <div className="chat-window">
      <div className="chat-header">
        <div className="chat-header-profile">
          <div className="chat-header-info">
            <div className="chat-header-topline">
              <h3>{otherUser.name}</h3>
              <span className="chat-header-updated">
                {lastMessage ? `Last update ${formatMessageTime(lastMessage.time)}` : 'New conversation'}
              </span>
            </div>
            <span className="user-status-text">
              {otherUser.status === 'online' ? 'Online now' : otherUser.lastSeen}
            </span>
          </div>
        </div>

        <div className="chat-header-meta">
          <span className="chat-header-badge">
            {activeChat.messages.length} {activeChat.messages.length === 1 ? 'message' : 'messages'}
          </span>
        </div>
      </div>

      <div className="messages-container">
        {orderedMessages.length === 0 ? (
          <div className="chat-starter-card">
            <strong>{otherUser.name}</strong> is ready to chat.
            <span>Send the first message. Emojis and timestamps are ready in the chat box below.</span>
          </div>
        ) : (
          orderedMessages.map((message, index) => {
            const previousMessage = orderedMessages[index - 1];
            const showDayDivider =
              !previousMessage || !isSameCalendarDay(previousMessage.time, message.time);

            return (
              <Fragment key={message.id}>
                {showDayDivider && (
                  <div className="message-day-divider">
                    <span>{formatDayLabel(message.time)}</span>
                  </div>
                )}
                <MessageBubble
                  message={message}
                  isOwn={message.sender === currentUser.id}
                  isLast={index === orderedMessages.length - 1}
                />
              </Fragment>
            );
          })
        )}
        {isTyping && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      <MessageInput />
    </div>
  );
};

const TypingIndicator = () => (
  <div className="typing-indicator">
    <div className="typing-dots">
      <span />
      <span />
      <span />
    </div>
    <span className="typing-text">typing...</span>
  </div>
);

export default ChatWindow;
