import { useState } from 'react';
import { useChat } from '../context/ChatContext';

const FriendRequests = () => {
  const { currentUser, users, acceptFriendRequest, rejectFriendRequest } = useChat();
  const [processingId, setProcessingId] = useState(null);

  if (!currentUser?.receivedRequests?.length) {
    return null;
  }

  const requestUsers = currentUser.receivedRequests
    .map((userId) => users.find((user) => user.id === userId))
    .filter(Boolean);

  const handleAccept = (userId) => {
    setProcessingId(userId);
    acceptFriendRequest(userId);
    setTimeout(() => setProcessingId(null), 1500);
  };

  const handleReject = (userId) => {
    setProcessingId(userId);
    rejectFriendRequest(userId);
    setTimeout(() => setProcessingId(null), 500);
  };

  return (
    <div className="friend-requests-section">
      <h4 className="friend-requests-title">
        Follow Requests ({currentUser.receivedRequests.length})
      </h4>
      <div className="friend-requests-list">
        {requestUsers.map((user) => (
          <div key={user.id} className="friend-request-item">
            <div className="friend-request-info">
              <span className="friend-request-name">{user.name}</span>
            </div>
            <div className="friend-request-actions">
              <button
                type="button"
                className="btn-accept-small"
                onClick={() => handleAccept(user.id)}
                disabled={processingId === user.id}
                title="Accept request and start chat"
              >
                {processingId === user.id ? '...' : 'Accept'}
              </button>
              <button
                type="button"
                className="btn-reject-small"
                onClick={() => handleReject(user.id)}
                disabled={processingId === user.id}
                title="Reject request"
              >
                {processingId === user.id ? '...' : 'Reject'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FriendRequests;
