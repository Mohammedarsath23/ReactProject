import { useChat } from '../context/ChatContext';
import UserSwitcher from '../components/UserSwitcher';
import UserSearch from '../components/UserSearch';
import FriendRequests from '../components/FriendRequests';
import UserList from '../components/UserList';
import ChatList from '../components/ChatList';
import ChatWindow from '../components/ChatWindow';
import '../styles/chat.css';

const Home = () => {
  const { darkMode, activeChat, setDarkMode } = useChat();
  const themeIcon = darkMode ? '\u2600' : '\u263E';

  return (
    <div className={`home-container ${darkMode ? 'dark' : ''}`}>
      <div className="home-sidebar">
        <div className="sidebar-header">
          <UserSwitcher />
          <button
            type="button"
            className={`theme-toggle ${darkMode ? 'is-dark' : 'is-light'}`}
            onClick={() => setDarkMode((previousMode) => !previousMode)}
            title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            <span className="theme-toggle-icon" aria-hidden="true">
              {themeIcon}
            </span>
          </button>
        </div>
        <UserSearch />
        <FriendRequests />
        <UserList />
        <ChatList />
      </div>
      <div className="home-main">
        {activeChat ? (
          <ChatWindow />
        ) : (
          <div className="no-chat-selected">
            <h2>Welcome to Multi-User Chat</h2>
            <p>Select a conversation to start messaging</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
