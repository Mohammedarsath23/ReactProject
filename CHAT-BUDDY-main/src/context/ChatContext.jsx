// @refresh reset
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { initialChats } from '../data/chats';
import { users as initialUsers } from '../data/users';

const STORAGE_KEY = 'chatBuddyData';
const CHANNEL_NAME = 'chat-app';
const ChatContext = createContext();

const appendUnique = (items = [], value) =>
  items.includes(value) ? items : [...items, value];

const removeValue = (items = [], value) => items.filter((item) => item !== value);

const normalizeUser = (user) => {
  const { avatar, ...safeUser } = user;

  return {
    ...safeUser,
    friends: [...new Set(user.friends || [])],
    sentRequests: [...new Set(user.sentRequests || [])],
    receivedRequests: [...new Set(user.receivedRequests || [])],
    status: user.status || 'offline',
    lastSeen: user.lastSeen || 'Offline'
  };
};

const buildChatKey = (participants = []) =>
  [...participants].sort((left, right) => left - right).join(':');

const getLatestMessage = (messages = []) =>
  messages.reduce((latestMessage, candidateMessage) => {
    if (!latestMessage) {
      return candidateMessage;
    }

    const latestTime = new Date(latestMessage.time).getTime();
    const candidateTime = new Date(candidateMessage.time).getTime();

    if (candidateTime > latestTime) {
      return candidateMessage;
    }

    if (candidateTime === latestTime && candidateMessage.id > latestMessage.id) {
      return candidateMessage;
    }

    return latestMessage;
  }, null);

const normalizeChat = (chat) => ({
  ...chat,
  participants: [...(chat.participants || [])].sort((left, right) => left - right),
  messages: [...(chat.messages || [])]
});

const mergeUsers = (storedUsers = []) => {
  const mergedUsers = new Map(
    initialUsers.map((user) => [user.id, normalizeUser(user)])
  );

  storedUsers.forEach((user) => {
    const existingUser = mergedUsers.get(user.id) || {};
    mergedUsers.set(user.id, normalizeUser({ ...existingUser, ...user }));
  });

  return [...mergedUsers.values()];
};

const mergeChats = (storedChats = []) => {
  const mergedChats = new Map(
    initialChats.map((chat) => [buildChatKey(chat.participants), normalizeChat(chat)])
  );

  storedChats.forEach((chat) => {
    mergedChats.set(buildChatKey(chat.participants), normalizeChat(chat));
  });

  return [...mergedChats.values()];
};

const createChat = (userId1, userId2) =>
  normalizeChat({
    id: Date.now() + Math.random(),
    participants: [userId1, userId2],
    messages: []
  });

const ensureDirectChat = (chatList, userId1, userId2) => {
  const chatKey = buildChatKey([userId1, userId2]);
  const existingChat = chatList.find(
    (chat) => buildChatKey(chat.participants) === chatKey
  );

  if (existingChat) {
    return { chats: chatList, chat: existingChat, created: false };
  }

  const newChat = createChat(userId1, userId2);
  return { chats: [...chatList, newChat], chat: newChat, created: true };
};

const addMessageToChat = (chatList, chatId, participants, message) => {
  let nextChats = chatList;

  if (!chatList.some((chat) => chat.id === chatId) && participants?.length === 2) {
    const { chats: chatsWithConversation, chat } = ensureDirectChat(
      chatList,
      participants[0],
      participants[1]
    );

    nextChats = chatsWithConversation.map((existingChat) =>
      existingChat.id === chat.id ? { ...existingChat, id: chatId } : existingChat
    );
  }

  return nextChats.map((chat) => {
    if (chat.id !== chatId) {
      return chat;
    }

    if (chat.messages.some((existingMessage) => existingMessage.id === message.id)) {
      return chat;
    }

    return {
      ...chat,
      messages: [...chat.messages, message]
    };
  });
};

const applyFriendRequest = (userList, requesterId, receiverId) =>
  userList.map((user) => {
    if (user.id === requesterId) {
      return normalizeUser({
        ...user,
        sentRequests: appendUnique(user.sentRequests, receiverId)
      });
    }

    if (user.id === receiverId) {
      return normalizeUser({
        ...user,
        receivedRequests: appendUnique(user.receivedRequests, requesterId)
      });
    }

    return user;
  });

const applyFriendResponse = (userList, requesterId, receiverId, accepted) =>
  userList.map((user) => {
    if (user.id === requesterId) {
      return normalizeUser({
        ...user,
        friends: accepted ? appendUnique(user.friends, receiverId) : user.friends,
        sentRequests: removeValue(user.sentRequests, receiverId),
        receivedRequests: removeValue(user.receivedRequests, receiverId)
      });
    }

    if (user.id === receiverId) {
      return normalizeUser({
        ...user,
        friends: accepted ? appendUnique(user.friends, requesterId) : user.friends,
        sentRequests: removeValue(user.sentRequests, requesterId),
        receivedRequests: removeValue(user.receivedRequests, requesterId)
      });
    }

    return user;
  });

const removeFriendship = (userList, userId1, userId2) =>
  userList.map((user) => {
    if (user.id !== userId1 && user.id !== userId2) {
      return user;
    }

    const otherUserId = user.id === userId1 ? userId2 : userId1;

    return normalizeUser({
      ...user,
      friends: removeValue(user.friends, otherUserId),
      sentRequests: removeValue(user.sentRequests, otherUserId),
      receivedRequests: removeValue(user.receivedRequests, otherUserId)
    });
  });

const getInitialState = () => {
  const fallbackState = {
    users: mergeUsers(),
    chats: mergeChats(),
    currentUserId: null,
    activeChatId: null,
    darkMode: false
  };

  if (typeof window === 'undefined') {
    return fallbackState;
  }

  const storedState = window.localStorage.getItem(STORAGE_KEY);
  if (!storedState) {
    return fallbackState;
  }

  try {
    const parsedState = JSON.parse(storedState);
    const users = mergeUsers(parsedState.users);
    const chats = mergeChats(parsedState.chats);
    const storedCurrentUserId = parsedState.currentUserId ?? parsedState.currentUser?.id;
    const storedActiveChatId = parsedState.activeChatId ?? parsedState.activeChat?.id;
    const currentUserId = users.some((user) => user.id === storedCurrentUserId)
      ? storedCurrentUserId
      : null;
    const activeChatId = chats.some((chat) => chat.id === storedActiveChatId)
      ? storedActiveChatId
      : null;

    return {
      users,
      chats,
      currentUserId,
      activeChatId,
      darkMode: Boolean(parsedState.darkMode)
    };
  } catch (error) {
    console.warn('Failed to parse saved chat data', error);
    return fallbackState;
  }
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within ChatProvider');
  }
  return context;
};

export const ChatProvider = ({ children }) => {
  const initialStateRef = useRef(null);
  if (!initialStateRef.current) {
    initialStateRef.current = getInitialState();
  }
  const [users, setUsers] = useState(initialStateRef.current.users);
  const [chats, setChats] = useState(initialStateRef.current.chats);
  const [currentUserId, setCurrentUserId] = useState(initialStateRef.current.currentUserId);
  const [activeChatId, setActiveChatId] = useState(initialStateRef.current.activeChatId);
  const [isTyping, setIsTyping] = useState(false);
  const [darkMode, setDarkMode] = useState(initialStateRef.current.darkMode);
  const [searchQuery, setSearchQuery] = useState('');
  const [notification, setNotification] = useState(null);

  const broadcastChannelRef = useRef(null);
  const currentUserIdRef = useRef(currentUserId);
  const usersRef = useRef(users);
  const chatsRef = useRef(chats);
  const notificationTimeoutRef = useRef(null);

  const currentUser = users.find((user) => user.id === currentUserId) || null;
  const activeChat = chats.find((chat) => chat.id === activeChatId) || null;

  useEffect(() => {
    currentUserIdRef.current = currentUserId;
    usersRef.current = users;
    chatsRef.current = chats;
  }, [currentUserId, users, chats]);

  const showNotification = (message, type = 'info', duration = 3000) => {
    if (notificationTimeoutRef.current) {
      clearTimeout(notificationTimeoutRef.current);
    }

    setNotification({ message, type });
    notificationTimeoutRef.current = setTimeout(() => {
      setNotification(null);
      notificationTimeoutRef.current = null;
    }, duration);
  };

  const postToChannel = (type, data) => {
    if (broadcastChannelRef.current) {
      broadcastChannelRef.current.postMessage({ type, data });
    }
  };

  const selectChat = (chatOrId) => {
    if (!chatOrId) {
      setActiveChatId(null);
      return;
    }

    setActiveChatId(typeof chatOrId === 'object' ? chatOrId.id : chatOrId);
  };

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }

    if (window.BroadcastChannel) {
      broadcastChannelRef.current = new window.BroadcastChannel(CHANNEL_NAME);
      broadcastChannelRef.current.onmessage = ({ data }) => {
        const { type, data: payload } = data;

        switch (type) {
          case 'NEW_MESSAGE': {
            setChats((previousChats) =>
              addMessageToChat(
                previousChats,
                payload.chatId,
                payload.participants,
                payload.message
              )
            );
            break;
          }
          case 'USER_STATUS_UPDATE': {
            setUsers((previousUsers) =>
              previousUsers.map((user) =>
                user.id === payload.userId
                  ? normalizeUser({
                      ...user,
                      status: payload.status,
                      lastSeen: payload.lastSeen
                    })
                  : user
              )
            );
            break;
          }
          case 'NEW_USER': {
            setUsers((previousUsers) => {
              if (previousUsers.some((user) => user.id === payload.user.id)) {
                return previousUsers;
              }
              return [...previousUsers, normalizeUser(payload.user)];
            });
            break;
          }
          case 'FRIEND_REQUEST_SENT': {
            setUsers((previousUsers) =>
              applyFriendRequest(previousUsers, payload.requesterId, payload.receiverId)
            );

            if (currentUserIdRef.current === payload.receiverId) {
              const requester = usersRef.current.find(
                (user) => user.id === payload.requesterId
              );
              showNotification(
                `${requester?.name || 'Someone'} sent you a follow request.`,
                'info'
              );
            }
            break;
          }
          case 'FRIEND_REQUEST_RESPONDED': {
            setUsers((previousUsers) =>
              applyFriendResponse(
                previousUsers,
                payload.requesterId,
                payload.receiverId,
                payload.accepted
              )
            );

            if (payload.accepted) {
              setChats((previousChats) =>
                ensureDirectChat(
                  previousChats,
                  payload.requesterId,
                  payload.receiverId
                ).chats
              );

              if (currentUserIdRef.current === payload.requesterId) {
                const receiver = usersRef.current.find(
                  (user) => user.id === payload.receiverId
                );
                showNotification(
                  `${receiver?.name || 'A user'} accepted your follow request.`,
                  'success'
                );
              }
            }
            break;
          }
          case 'FRIEND_REMOVED': {
            setUsers((previousUsers) =>
              removeFriendship(previousUsers, payload.userId1, payload.userId2)
            );

            if (currentUserIdRef.current === payload.userId1) {
              setActiveChatId((previousChatId) => {
                const openChat = chatsRef.current.find(
                  (chat) => chat.id === previousChatId
                );
                if (!openChat) {
                  return previousChatId;
                }

                return openChat.participants.includes(payload.userId2)
                  ? null
                  : previousChatId;
              });
            }
            break;
          }
          default:
            break;
        }
      };
    }

    const handleStorage = (event) => {
      if (event.key !== STORAGE_KEY || !event.newValue) {
        return;
      }

      try {
        const parsedState = JSON.parse(event.newValue);
        const nextUsers = mergeUsers(parsedState.users);
        const nextChats = mergeChats(parsedState.chats);

        setUsers(nextUsers);
        setChats(nextChats);
        setDarkMode(Boolean(parsedState.darkMode));
        setCurrentUserId((previousUserId) =>
          nextUsers.some((user) => user.id === previousUserId) ? previousUserId : null
        );
        setActiveChatId((previousChatId) =>
          nextChats.some((chat) => chat.id === previousChatId) ? previousChatId : null
        );
      } catch (error) {
        console.warn('Failed to sync saved chat data', error);
      }
    };

    window.addEventListener('storage', handleStorage);

    return () => {
      window.removeEventListener('storage', handleStorage);

      if (broadcastChannelRef.current) {
        broadcastChannelRef.current.close();
        broadcastChannelRef.current = null;
      }

      if (notificationTimeoutRef.current) {
        clearTimeout(notificationTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        users,
        chats,
        currentUserId,
        activeChatId,
        darkMode
      })
    );
  }, [users, chats, currentUserId, activeChatId, darkMode]);

  useEffect(() => {
    document.body.classList.toggle('dark-mode', darkMode);
  }, [darkMode]);

  const getUserChats = () => {
    if (!currentUser) {
      return [];
    }

    return chats
      .filter((chat) => chat.participants.includes(currentUser.id))
      .sort((leftChat, rightChat) => {
        const leftTimestamp = getLatestMessage(leftChat.messages)?.time || 0;
        const rightTimestamp = getLatestMessage(rightChat.messages)?.time || 0;
        return new Date(rightTimestamp) - new Date(leftTimestamp);
      });
  };

  const getOtherParticipant = (chat) => {
    if (!currentUser || !chat) {
      return null;
    }

    const otherUserId = chat.participants.find(
      (participantId) => participantId !== currentUser.id
    );

    return users.find((user) => user.id === otherUserId) || null;
  };

  const getChatBetweenUsers = (userId1, userId2) =>
    chats.find(
      (chat) => buildChatKey(chat.participants) === buildChatKey([userId1, userId2])
    );

  const startChatWith = (otherUserId) => {
    if (!currentUser) {
      return false;
    }

    if (!currentUser.friends.includes(otherUserId)) {
      showNotification('Accept the follow request before starting a chat.', 'info');
      return false;
    }

    const { chats: nextChats, chat } = ensureDirectChat(
      chats,
      currentUser.id,
      otherUserId
    );

    if (nextChats !== chats) {
      setChats(nextChats);
    }

    setActiveChatId(chat.id);
    return true;
  };

  const sendFriendRequest = (toUserId) => {
    if (!currentUser || currentUser.id === toUserId) {
      return false;
    }

    const relationship = currentUser.friends.includes(toUserId)
      ? 'friend'
      : currentUser.sentRequests.includes(toUserId)
        ? 'sent'
        : currentUser.receivedRequests.includes(toUserId)
          ? 'received'
          : 'none';

    if (relationship !== 'none') {
      return false;
    }

    const targetUser = users.find((user) => user.id === toUserId);
    setUsers((previousUsers) =>
      applyFriendRequest(previousUsers, currentUser.id, toUserId)
    );
    showNotification(`Follow request sent to ${targetUser?.name || 'user'}.`, 'success');
    postToChannel('FRIEND_REQUEST_SENT', {
      requesterId: currentUser.id,
      receiverId: toUserId
    });
    return true;
  };

  const acceptFriendRequest = (fromUserId) => {
    if (!currentUser || !currentUser.receivedRequests.includes(fromUserId)) {
      return false;
    }

    const fromUser = users.find((user) => user.id === fromUserId);
    const { chats: nextChats, chat } = ensureDirectChat(
      chats,
      currentUser.id,
      fromUserId
    );

    setUsers((previousUsers) =>
      applyFriendResponse(previousUsers, fromUserId, currentUser.id, true)
    );
    setChats(nextChats);
    setActiveChatId(chat.id);
    showNotification(`You are now connected with ${fromUser?.name || 'user'}.`, 'success');
    postToChannel('FRIEND_REQUEST_RESPONDED', {
      requesterId: fromUserId,
      receiverId: currentUser.id,
      accepted: true
    });
    return true;
  };

  const rejectFriendRequest = (fromUserId) => {
    if (!currentUser || !currentUser.receivedRequests.includes(fromUserId)) {
      return false;
    }

    const fromUser = users.find((user) => user.id === fromUserId);
    setUsers((previousUsers) =>
      applyFriendResponse(previousUsers, fromUserId, currentUser.id, false)
    );
    showNotification(`Request from ${fromUser?.name || 'user'} declined.`, 'info');
    postToChannel('FRIEND_REQUEST_RESPONDED', {
      requesterId: fromUserId,
      receiverId: currentUser.id,
      accepted: false
    });
    return true;
  };

  const removeFriend = (friendId) => {
    if (!currentUser || !currentUser.friends.includes(friendId)) {
      return false;
    }

    setUsers((previousUsers) =>
      removeFriendship(previousUsers, currentUser.id, friendId)
    );

    setActiveChatId((previousChatId) => {
      const openChat = chats.find((chat) => chat.id === previousChatId);
      if (!openChat) {
        return previousChatId;
      }

      return openChat.participants.includes(friendId) ? null : previousChatId;
    });

    showNotification('Follow removed.', 'info');
    postToChannel('FRIEND_REMOVED', {
      userId1: currentUser.id,
      userId2: friendId
    });
    return true;
  };

  const getSearchedUsers = () => {
    if (!currentUser || !searchQuery.trim()) {
      return [];
    }

    const query = searchQuery.trim().toLowerCase();
    return users.filter(
      (user) => user.id !== currentUser.id && user.name.toLowerCase().includes(query)
    );
  };

  const getUserRelationship = (userId) => {
    if (!currentUser) {
      return 'none';
    }

    if (currentUser.friends.includes(userId)) {
      return 'friend';
    }

    if (currentUser.sentRequests.includes(userId)) {
      return 'sent';
    }

    if (currentUser.receivedRequests.includes(userId)) {
      return 'received';
    }

    return 'none';
  };

  const sendMessage = (text, replyTo = null) => {
    if (!currentUser || !activeChat || (!text.trim() && !replyTo)) {
      return false;
    }

    const newMessage = {
      id: Date.now() + Math.random(),
      text,
      sender: currentUser.id,
      time: new Date().toISOString(),
      status: 'sent',
      replyTo,
      seenAt: null
    };

    setChats((previousChats) =>
      previousChats.map((chat) =>
        chat.id === activeChat.id
          ? { ...chat, messages: [...chat.messages, newMessage] }
          : chat
      )
    );

    postToChannel('NEW_MESSAGE', {
      chatId: activeChat.id,
      participants: activeChat.participants,
      message: newMessage
    });

    setTimeout(() => {
      setChats((previousChats) =>
        previousChats.map((chat) =>
          chat.id === activeChat.id
            ? {
                ...chat,
                messages: chat.messages.map((message) =>
                  message.id === newMessage.id
                    ? { ...message, status: 'delivered' }
                    : message
                )
              }
            : chat
        )
      );
    }, 1000);

    setTimeout(() => {
      setChats((previousChats) =>
        previousChats.map((chat) =>
          chat.id === activeChat.id
            ? {
                ...chat,
                messages: chat.messages.map((message) =>
                  message.id === newMessage.id
                    ? { ...message, status: 'read' }
                    : message
                )
              }
            : chat
        )
      );
    }, 2000);

    return true;
  };

  const markMessagesAsSeen = (chatId) => {
    if (!currentUser) {
      return;
    }

    const now = new Date().toISOString();
    setChats((previousChats) => {
      let changed = false;

      const nextChats = previousChats.map((chat) => {
        if (chat.id !== chatId) {
          return chat;
        }

        const nextMessages = chat.messages.map((message) => {
          if (message.sender === currentUser.id || message.status === 'read') {
            return message;
          }

          changed = true;
          return { ...message, status: 'read', seenAt: now };
        });

        return changed ? { ...chat, messages: nextMessages } : chat;
      });

      return changed ? nextChats : previousChats;
    });
  };

  const editMessage = (messageId, newText) => {
    if (!activeChat) {
      return;
    }

    setChats((previousChats) =>
      previousChats.map((chat) =>
        chat.id === activeChat.id
          ? {
              ...chat,
              messages: chat.messages.map((message) =>
                message.id === messageId
                  ? { ...message, text: newText, edited: true }
                  : message
              )
            }
          : chat
      )
    );
  };

  const deleteMessage = (messageId) => {
    if (!activeChat) {
      return;
    }

    setChats((previousChats) =>
      previousChats.map((chat) =>
        chat.id === activeChat.id
          ? {
              ...chat,
              messages: chat.messages.filter((message) => message.id !== messageId)
            }
          : chat
      )
    );
  };

  const simulateTyping = () => {
    setIsTyping(true);
    setTimeout(() => setIsTyping(false), 3000);
  };

  const getLastMessage = (chat) => {
    if (!chat?.messages.length) {
      return 'No messages yet';
    }

    const lastMessage = getLatestMessage(chat.messages);
    return `${lastMessage.sender === currentUser?.id ? 'You: ' : ''}${lastMessage.text}`;
  };

  const getFilteredChats = () => {
    const userChats = getUserChats();
    if (!searchQuery.trim()) {
      return userChats;
    }

    const query = searchQuery.trim().toLowerCase();
    return userChats.filter((chat) => {
      const otherUser = getOtherParticipant(chat);
      return otherUser ? otherUser.name.toLowerCase().includes(query) : false;
    });
  };

  const login = (name, phone) => {
    const trimmedName = name.trim().toLowerCase();
    const trimmedPhone = phone.trim();
    const user = users.find(
      (candidate) =>
        candidate.name.toLowerCase() === trimmedName && candidate.phone === trimmedPhone
    );

    if (!user) {
      return false;
    }

    setUsers((previousUsers) =>
      previousUsers.map((candidate) =>
        candidate.id === user.id
          ? normalizeUser({
              ...candidate,
              status: 'online',
              lastSeen: 'Online'
            })
          : candidate
      )
    );
    setCurrentUserId(user.id);
    setActiveChatId(null);
    postToChannel('USER_STATUS_UPDATE', {
      userId: user.id,
      status: 'online',
      lastSeen: 'Online'
    });
    return true;
  };

  const register = (name, phone) => {
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName || !trimmedPhone) {
      return false;
    }

    const alreadyExists = users.some(
      (user) =>
        user.name.toLowerCase() === trimmedName.toLowerCase() ||
        user.phone === trimmedPhone
    );

    if (alreadyExists) {
      return false;
    }

    const newUser = normalizeUser({
      id: Date.now(),
      name: trimmedName,
      phone: trimmedPhone,
      status: 'online',
      lastSeen: 'Online'
    });

    setUsers((previousUsers) => [...previousUsers, newUser]);
    setCurrentUserId(newUser.id);
    setActiveChatId(null);
    postToChannel('NEW_USER', { user: newUser });
    postToChannel('USER_STATUS_UPDATE', {
      userId: newUser.id,
      status: 'online',
      lastSeen: 'Online'
    });
    return true;
  };

  const logout = () => {
    if (currentUser) {
      const lastSeen = `Last seen ${new Date().toLocaleTimeString()}`;
      setUsers((previousUsers) =>
        previousUsers.map((user) =>
          user.id === currentUser.id
            ? normalizeUser({ ...user, status: 'offline', lastSeen })
            : user
        )
      );
      postToChannel('USER_STATUS_UPDATE', {
        userId: currentUser.id,
        status: 'offline',
        lastSeen
      });
    }

    setCurrentUserId(null);
    setActiveChatId(null);
  };

  const value = {
    currentUser,
    users,
    chats,
    activeChat,
    setActiveChat: selectChat,
    isTyping,
    darkMode,
    setDarkMode,
    searchQuery,
    setSearchQuery,
    notification,
    showNotification,
    getUserChats,
    getOtherParticipant,
    getChatBetweenUsers,
    startChatWith,
    sendFriendRequest,
    acceptFriendRequest,
    rejectFriendRequest,
    removeFriend,
    getSearchedUsers,
    getUserRelationship,
    sendMessage,
    editMessage,
    deleteMessage,
    simulateTyping,
    getLastMessage,
    getFilteredChats,
    login,
    register,
    logout,
    markMessagesAsSeen
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};
