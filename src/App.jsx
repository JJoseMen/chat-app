import { useState } from 'react';
import { SocketProvider } from './context/SocketContext';
import Login from './pages/Login';
import ChatRoom from './pages/ChatRoom';
import './App.css';

function App() {
  const [user, setUser] = useState(null);

  const handleLogin = (username, room) => {
    setUser({ username, room });
  };

  const handleLeave = () => {
    setUser(null);
  };

  return (
    <SocketProvider>
      <div className="app">
        {!user ? (
          <Login onLogin={handleLogin} />
        ) : (
          <ChatRoom 
            username={user.username} 
            room={user.room} 
            onLeave={handleLeave}
          />
        )}
      </div>
    </SocketProvider>
  );
}

export default App;