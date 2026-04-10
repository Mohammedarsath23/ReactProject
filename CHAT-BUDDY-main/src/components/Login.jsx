import { useState } from 'react';
import { useChat } from '../context/ChatContext';
import '../styles/login.css';

const Login = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const { login, register } = useChat();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    
    if (isRegister) {
      if (register(username, phone)) {
        // Successfully registered and logged in
      } else {
        setError('Username or phone number already exists');
      }
    } else {
      if (!login(username, phone)) {
        setError('Invalid username or phone number');
      }
    }
  };

  const toggleMode = () => {
    setIsRegister(!isRegister);
    setError('');
    setUsername('');
    setPhone('');
  };

  return (
    <div className="login-container">
      <div className="login-window">
        <h2>{isRegister ? 'Register for Chat Buddy' : 'Login to Chat Buddy'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="phone">Phone Number</label>
            <input
              type="tel"
              id="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 1234567890"
              required
            />
          </div>
          {error && <p className="error">{error}</p>}
          <button type="submit" className="login-btn">
            {isRegister ? 'Register' : 'Login'}
          </button>
        </form>
        <p className="toggle-mode">
          {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button type="button" onClick={toggleMode} className="toggle-btn">
            {isRegister ? 'Login' : 'Register'}
          </button>
        </p>
      </div>
    </div>
  );
};

export default Login;
