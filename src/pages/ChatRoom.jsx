import { useState, useEffect, useRef } from 'react';
import { useSocket } from '../context/SocketContext';
import { Send, Users, LogOut, Smile } from 'lucide-react';
import './ChatRoom.css';

export default function ChatRoom({ username, room, onLeave }) {
  const { socket } = useSocket();
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [roomUsers, setRoomUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!socket) return;

    // Unirse a sala
    socket.emit('join-room', { username, room });

    // Escuchar mensajes
    socket.on('new-message', (message) => {
      setMessages(prev => [...prev, message]);
    });

    // Usuarios en sala
    socket.on('room-users', (users) => {
      setRoomUsers(users);
    });

    // Usuario escribiendo
    socket.on('user-typing', ({ username, isTyping }) => {
      if (isTyping) {
        setTypingUsers(prev => [...new Set([...prev, username])]);
      } else {
        setTypingUsers(prev => prev.filter(u => u !== username));
      }
    });

    // Notificaciones
    socket.on('user-joined', (data) => {
      setMessages(prev => [...prev, { ...data, type: 'notification' }]);
    });

    socket.on('user-left', (data) => {
      setMessages(prev => [...prev, { ...data, type: 'notification' }]);
    });

    return () => {
      socket.off('new-message');
      socket.off('room-users');
      socket.off('user-typing');
      socket.off('user-joined');
      socket.off('user-left');
    };
  }, [socket, username, room]);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!inputMessage.trim() || !socket) return;

    socket.emit('send-message', {
      message: inputMessage.trim(),
      room
    });

    setInputMessage('');
    socket.emit('typing', { isTyping: false });
  };

  const handleTyping = (e) => {
    setInputMessage(e.target.value);
    if (socket) {
      socket.emit('typing', { isTyping: e.target.value.length > 0 });
    }
  };

  const handleLeave = () => {
    if (socket) {
      socket.disconnect();
    }
    onLeave();
  };

  return (
    <div className="chat-room">
      {/* Sidebar */}
      <aside className="chat-sidebar">
        <div className="room-info">
          <h3><span className="room-indicator">#</span>{room}</h3>
          <p>{roomUsers.length} usuarios conectados</p>
        </div>
        
        <div className="users-list">
          <h4><Users size={16} /> En línea</h4>
          {roomUsers.map((user, idx) => (
            <div key={idx} className={`user-item ${user.username === username ? 'me' : ''}`}>
              <div className="user-avatar">{user.username[0].toUpperCase()}</div>
              <span>{user.username} {user.username === username && '(Tú)'}</span>
              <div className="online-dot"></div>
            </div>
          ))}
        </div>
        
        <button className="leave-btn" onClick={handleLeave}>
          <LogOut size={18} /> Salir
        </button>
      </aside>

      {/* Main Chat */}
      <main className="chat-main">
        {/* Header */}
        <header className="chat-header">
          <div>
            <h2>#{room}</h2>
            <p>{messages.filter(m => m.type === 'message').length} mensajes</p>
          </div>
          <div className="connection-status">
            <span className="status-dot"></span> Conectado
          </div>
        </header>

        {/* Messages */}
        <div className="messages-container">
          {messages.map((msg, idx) => (
            <div key={idx} className={`message ${msg.type || 'message'}`}>
              {msg.type === 'notification' ? (
                <div className="notification">
                  <span>{msg.message}</span>
                  <time>{msg.time}</time>
                </div>
              ) : (
                <>
                  <div className="message-avatar">{msg.username[0].toUpperCase()}</div>
                  <div className="message-content">
                    <div className="message-header">
                      <span className="message-author">{msg.username}</span>
                      <time>{msg.time}</time>
                    </div>
                    <p className="message-text">{msg.message}</p>
                  </div>
                </>
              )}
            </div>
          ))}
          
          {typingUsers.length > 0 && (
            <div className="typing-indicator">
              <span>{typingUsers.join(', ')} está{typingUsers.length > 1 ? 'n' : ''} escribiendo...</span>
              <div className="typing-dots">
                <span></span><span></span><span></span>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <form className="message-input" onSubmit={sendMessage}>
          <button type="button" className="emoji-btn">
            <Smile size={22} />
          </button>
          <input
            type="text"
            value={inputMessage}
            onChange={handleTyping}
            placeholder="Escribe un mensaje..."
            maxLength={500}
          />
          <button type="submit" className="send-btn" disabled={!inputMessage.trim()}>
            <Send size={20} />
          </button>
        </form>
      </main>
    </div>
  );
}