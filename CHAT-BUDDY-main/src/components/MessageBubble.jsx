import { useEffect, useRef, useState } from 'react';
import { useChat } from '../context/ChatContext';
import { formatFullTimestamp, formatMessageTime } from '../utils/formatTime';

const MessageBubble = ({ message, isOwn, isLast }) => {
  const { editMessage, deleteMessage } = useChat();
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(message.text);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    setEditText(message.text);
  }, [message.text]);

  useEffect(() => {
    if (!isMenuOpen) {
      return undefined;
    }

    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMenuOpen]);

  const getStatusLabel = () => {
    switch (message.status) {
      case 'sent':
        return 'Sent';
      case 'delivered':
        return 'Delivered';
      case 'read':
        return 'Read';
      default:
        return '';
    }
  };

  const handleEdit = () => {
    if (editText.trim() && editText !== message.text) {
      editMessage(message.id, editText);
    }
    setIsEditing(false);
    setIsMenuOpen(false);
  };

  const handleDelete = () => {
    if (window.confirm('Delete this message?')) {
      deleteMessage(message.id);
    }
    setIsMenuOpen(false);
  };

  const handleEditKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleEdit();
    }

    if (event.key === 'Escape') {
      setIsEditing(false);
      setEditText(message.text);
    }
  };

  if (isEditing) {
    return (
      <div className={`message-bubble ${isOwn ? 'own' : 'other'}`}>
        <div className="edit-message-container">
          <input
            type="text"
            value={editText}
            onChange={(event) => setEditText(event.target.value)}
            onKeyDown={handleEditKeyDown}
            autoFocus
          />
          <button type="button" onClick={handleEdit}>
            Save
          </button>
          <button
            type="button"
            onClick={() => {
              setIsEditing(false);
              setEditText(message.text);
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`message-bubble ${isOwn ? 'own' : 'other'}`}>
      <div className={`message-content ${isOwn ? 'has-menu' : ''}`}>
        {isOwn && (
          <div className="message-menu" ref={menuRef}>
            <button
              type="button"
              className={`message-menu-trigger ${isMenuOpen ? 'open' : ''}`}
              onClick={() => setIsMenuOpen((previous) => !previous)}
              aria-label="Message options"
              aria-expanded={isMenuOpen}
            >
              <span />
              <span />
              <span />
            </button>

            {isMenuOpen && (
              <div className="message-options" role="menu">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsEditing(true);
                    setIsMenuOpen(false);
                  }}
                >
                  Edit
                </button>
                <button type="button" role="menuitem" onClick={handleDelete}>
                  Delete
                </button>
              </div>
            )}
          </div>
        )}

        {message.replyTo && (
          <div className="reply-preview">
            <span>Replying to: {message.replyTo.text}</span>
          </div>
        )}

        <p className="message-text">{message.text}</p>

        <div className="message-meta">
          <div className="message-meta-left">
            <time
              className="message-time"
              dateTime={message.time}
              title={formatFullTimestamp(message.time)}
            >
              {formatMessageTime(message.time)}
            </time>
            {message.edited && <span className="edited-indicator">Edited</span>}
          </div>

          {isOwn && (
            <span className={`message-status is-${message.status}`}>
              {getStatusLabel()}
            </span>
          )}
        </div>

        {isOwn && isLast && message.seenAt && (
          <div className="seen-status" title={formatFullTimestamp(message.seenAt)}>
            Seen {formatFullTimestamp(message.seenAt)}
          </div>
        )}
      </div>
    </div>
  );
};

export default MessageBubble;
