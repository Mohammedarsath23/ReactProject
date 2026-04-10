import { useChat } from '../context/ChatContext';

const UserList = () => {
  const { currentUser, users, startChatWith } = useChat();

  if (!currentUser) {
    return null;
  }

  const friendIds = currentUser.friends || [];
  const friendUsers = friendIds
    .map((friendId) => users.find((user) => user.id === friendId))
    .filter(Boolean);

  return (
    <div className="user-list">
      <h3>Friends ({friendIds.length})</h3>
      <div className="users-container">
        {friendUsers.length === 0 ? (
          <div className="no-friends">
            <p>No friends yet. Search and follow users to start!</p>
          </div>
        ) : (
          friendUsers.map((user) => (
            <button
              key={user.id}
              type="button"
              className="user-item"
              onClick={() => startChatWith(user.id)}
            >
              <div className="user-item-info">
                <span className="user-name">{user.name}</span>
                <span className="user-status">
                  {user.status === 'online' ? 'Online' : user.lastSeen}
                </span>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
};

export default UserList;
