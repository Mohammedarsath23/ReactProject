import { useEffect, useRef, useState } from 'react';
import { useChat } from '../context/ChatContext';

const UserSwitcher = () => {
  const { currentUser, logout } = useChat();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!currentUser) {
    return null;
  }

  const handleLogout = () => {
    logout();
    setIsOpen(false);
  };

  return (
    <div className="user-switcher" ref={dropdownRef}>
      <button
        type="button"
        className="current-user"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
      >
        <div className="current-user-text">
          <span className="user-name">{currentUser.name}</span>
          <span className="user-phone">{currentUser.phone}</span>
        </div>
        <span className="dropdown-arrow">{isOpen ? '^' : 'v'}</span>
      </button>

      {isOpen && (
        <div className="user-dropdown" role="menu">
          <div className="user-dropdown-item current">
            <div className="user-info">
              <span className="user-name">{currentUser.name}</span>
              <span className="user-phone">{currentUser.phone}</span>
            </div>
          </div>
          <button
            type="button"
            className="user-dropdown-item logout"
            onClick={handleLogout}
            role="menuitem"
          >
            <span>Logout</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default UserSwitcher;
