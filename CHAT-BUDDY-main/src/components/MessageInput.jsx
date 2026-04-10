import { useState } from 'react';
import { useChat } from '../context/ChatContext';

const MessageInput = () => {
  const [message, setMessage] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const { sendMessage, simulateTyping } = useChat();
  const emojiOptions = [
    { symbol: '\u{1F44B}', label: 'Wave' },
    { symbol: '\u{1F600}', label: 'Smile' },
    { symbol: '\u{1F602}', label: 'Laugh' },
    { symbol: '\u{1F60D}', label: 'Heart eyes' },
    { symbol: '\u{2764}\uFE0F', label: 'Heart' },
    { symbol: '\u{1F44D}', label: 'Thumbs up' },
    { symbol: '\u{1F389}', label: 'Celebrate' },
    { symbol: '\u{1F525}', label: 'Fire' },
    { symbol: '\u{1F60E}', label: 'Cool' },
    { symbol: '\u{1F914}', label: 'Thinking' },
    { symbol: '\u{1F622}', label: 'Sad' },
    { symbol: '\u{1F64C}', label: 'Raise hands' }
  ];

  const handleSend = () => {
    if (message.trim()) {
      sendMessage(message);
      setMessage('');
      setShowEmojiPicker(false);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  const handleTyping = (event) => {
    setMessage(event.target.value);
    simulateTyping();
  };

  const addEmoji = (emoji) => {
    setMessage((previousMessage) => previousMessage + emoji);
  };

  return (
    <div className="message-input-container">
      <div className="message-input-shell">
        <div className="message-input-toolbar">
          <button
            type="button"
            className="emoji-button"
            onClick={() => setShowEmojiPicker((previous) => !previous)}
            aria-expanded={showEmojiPicker}
            aria-controls="emoji-picker"
          >
            <span className="emoji-button-icon" aria-hidden="true">
              {showEmojiPicker ? '\u2715' : '\u263A'}
            </span>
            <span>{showEmojiPicker ? 'Close emoji' : 'Emoji bar'}</span>
          </button>
          <span className="message-input-hint">
            Press Enter to send. Use Shift + Enter for a new line.
          </span>
        </div>

        <div className="message-compose-row">
          {showEmojiPicker && (
            <div className="emoji-picker" id="emoji-picker">
              {emojiOptions.map((emoji) => (
                <button
                  type="button"
                  key={emoji.symbol}
                  onClick={() => addEmoji(emoji.symbol)}
                  title={emoji.label}
                  aria-label={`Insert ${emoji.label} emoji`}
                >
                  {emoji.symbol}
                </button>
              ))}
            </div>
          )}

          <div className="message-input-wrapper">
            <textarea
              value={message}
              onChange={handleTyping}
              onKeyDown={handleKeyDown}
              placeholder="Write a message..."
              rows="1"
            />

            <button
              type="button"
              className="send-button"
              onClick={handleSend}
              disabled={!message.trim()}
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessageInput;
