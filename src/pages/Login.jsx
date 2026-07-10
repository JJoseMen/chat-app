import { useState } from 'react';
import { MessageSquare } from 'lucide-react';
import './Login.css';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [room, setRoom] = useState('General');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (username.trim()) {
      onLogin(username.trim(), room);
    }
  };

  const rooms = ['General', 'Tecnología', 'Música', 'Juegos'];

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <MessageSquare size={48} />
          <h1>ChatApp</h1>
        </div>
        
        <p className="login-desc">Únete a la conversación en tiempo real</p>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Tu nombre</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Ej: Juan José"
              maxLength={20}
              required
              autoFocus
            />
          </div>
          
          <div className="form-group">
            <label>Sala</label>
            <select value={room} onChange={(e) => setRoom(e.target.value)}>
              {rooms.map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
          
          <button type="submit" className="btn-login">
            <MessageSquare size={20} />
            Unirse al Chat
          </button>
        </form>
      </div>
    </div>
  );
}