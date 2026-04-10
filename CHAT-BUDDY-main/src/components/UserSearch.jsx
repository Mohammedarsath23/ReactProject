import { useState } from 'react';
import { useChat } from '../context/ChatContext';

const UserSearch = () => {
  const { searchQuery, setSearchQuery, getSearchedUsers } = useChat();
  const searchedUsers = getSearchedUsers();

  return (
    <div className="user-search">
      <input
        type="text"
        placeholder="Search users by name..."
        value={searchQuery}
        onChange={(event) => setSearchQuery(event.target.value)}
        className="search-input"
      />
      {searchQuery && (
        <button type="button" className="clear-search" onClick={() => setSearchQuery('')}>
          x
        </button>
      )}

      {searchQuery && (
        <div className="search-results">
          {searchedUsers.length === 0 ? (
            <div className="no-results">
              <p>No users found</p>
            </div>
          ) : (
            searchedUsers.map((user) => <UserSearchItem key={user.id} user={user} />)
          )}
        </div>
      )}
    </div>
  );
};

const UserSearchItem = ({ user }) => {
  const {
    getUserRelationship,
    sendFriendRequest,
    acceptFriendRequest,
    rejectFriendRequest,
    removeFriend
  } = useChat();
  const [isProcessing, setIsProcessing] = useState(false);
  const relationship = getUserRelationship(user.id);

  const handleFollow = () => {
    setIsProcessing(true);
    sendFriendRequest(user.id);
    setTimeout(() => setIsProcessing(false), 1000);
  };

  const handleAccept = () => {
    setIsProcessing(true);
    acceptFriendRequest(user.id);
    setTimeout(() => setIsProcessing(false), 1500);
  };

  const handleReject = () => {
    setIsProcessing(true);
    rejectFriendRequest(user.id);
    setTimeout(() => setIsProcessing(false), 500);
  };

  const handleUnfollow = () => {
    setIsProcessing(true);
    removeFriend(user.id);
    setTimeout(() => setIsProcessing(false), 500);
  };

  return (
    <div className="user-search-item">
      <div className="user-search-info">
        <span className="user-search-name">{user.name}</span>
        <span className="user-search-status">
          {user.status === 'online' ? 'Online' : 'Offline'}
        </span>
      </div>

      <div className="user-search-actions">
        {relationship === 'friend' && (
          <button
            type="button"
            className="btn-remove-friend"
            onClick={handleUnfollow}
            disabled={isProcessing}
          >
            Following
          </button>
        )}
        {relationship === 'sent' && (
          <button type="button" className="btn-pending" disabled>
            Sent
          </button>
        )}
        {relationship === 'received' && (
          <>
            <button
              type="button"
              className="btn-accept"
              onClick={handleAccept}
              disabled={isProcessing}
            >
              Accept
            </button>
            <button
              type="button"
              className="btn-reject"
              onClick={handleReject}
              disabled={isProcessing}
            >
              Reject
            </button>
          </>
        )}
        {relationship === 'none' && (
          <button
            type="button"
            className="btn-follow"
            onClick={handleFollow}
            disabled={isProcessing}
          >
            {isProcessing ? 'Following...' : 'Follow'}
          </button>
        )}
      </div>
    </div>
  );
};

export default UserSearch;
