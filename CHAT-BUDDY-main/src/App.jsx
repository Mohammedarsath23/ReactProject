import { ChatProvider, useChat } from './context/ChatContext';
import Home from './pages/Home';
import Login from './components/Login';
import './styles/login.css';

function App() {
  return (
    <ChatProvider>
      <NotificationBar />
      <AppContent />
    </ChatProvider>
  );
}

function AppContent() {
  const { currentUser } = useChat();
  return currentUser ? <Home /> : <Login />;
}

function NotificationBar() {
  const { notification } = useChat();

  if (!notification) {
    return null;
  }

  return (
    <div className={`notification-bar notification-${notification.type}`}>
      <span className="notification-message">{notification.message}</span>
    </div>
  );
}

export default App;
