import { useChat } from '../context/ChatContext';
import { formatTime } from '../utils/formatTime';

const ChatList = () => {
  const { getFilteredChats, activeChat, setActiveChat, currentUser, getOtherParticipant, getLastMessage } =
    useChat();
  const filteredChats = getFilteredChats();

  const friendChats = filteredChats.filter((chat) => {
    const friendId = chat.participants.find((participantId) => participantId !== currentUser?.id);
    return currentUser?.friends?.includes(friendId);
  });

  return (
    <div className="chat-list">
      <h3>Messages</h3>
      <div className="chats-container">
        {friendChats.length === 0 ? (
          <div className="no-chats">
            <p>No messages yet. Start chatting with your friends!</p>
          </div>
        ) : (
          friendChats.map((chat) => {
            const otherUser = getOtherParticipant(chat);
            const orderedMessages = [...chat.messages].sort((leftMessage, rightMessage) => {
              const leftTime = new Date(leftMessage.time).getTime();
              const rightTime = new Date(rightMessage.time).getTime();

              if (leftTime === rightTime) {
                return leftMessage.id - rightMessage.id;
              }

              return leftTime - rightTime;
            });
            const lastChatMessage = orderedMessages.at(-1);
            const lastTime = lastChatMessage ? formatTime(lastChatMessage.time) : '';
            const lastMessage = getLastMessage(chat);

            if (!otherUser) {
              return null;
            }

            return (
              <button
                key={chat.id}
                type="button"
                className={`chat-item ${activeChat?.id === chat.id ? 'active' : ''}`}
                onClick={() => setActiveChat(chat)}
                aria-pressed={activeChat?.id === chat.id}
              >
                <div className="chat-item-info">
                  <div className="chat-item-header">
                    <span className="chat-name">{otherUser.name}</span>
                    <span className="chat-time">{lastTime}</span>
                  </div>
                  <div className="chat-item-preview">
                    <p className="last-message">{lastMessage}</p>
                    {lastChatMessage &&
                      lastChatMessage.sender !== currentUser.id &&
                      lastChatMessage.status !== 'read' && (
                        <span className="unread-badge">New</span>
                      )}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};

export default ChatList;
