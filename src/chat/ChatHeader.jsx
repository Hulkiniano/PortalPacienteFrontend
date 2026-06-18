import { useNavigate } from 'react-router-dom';
import './Chat.css';

function ChatHeader({ nombre, especialidad, hospital, online }) {
  const navigate = useNavigate();

  const iniciales = nombre
    ? nombre.split(' ').filter((_, i) => i === 0 || i === 1).map(n => n[0]).join('')
    : '?';

  return (
    <div className="chat-header">

      <button
        className="chat-btn-volver"
        onClick={() => navigate('/home')}
        title="Volver al inicio"
        aria-label="Volver al inicio"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="2" aria-hidden="true">
          <polyline points="15 18 9 12 15 6" />
        </svg>
      </button>

      <div className="chat-avatar" aria-hidden="true">
        {iniciales}
      </div>
      <div className="chat-header-info">
        <span className="chat-header-nombre">{nombre}</span>
        <span className="chat-header-espec">{especialidad} · {hospital}</span>
      </div>
      <div className={`chat-estado-badge ${online ? 'chat-estado-badge--online' : ''}`}>
        <span className="chat-estado-dot" aria-hidden="true" />
        <span>{online ? 'En línea' : 'Desconectado'}</span>
      </div>

    </div>
  );
}

export default ChatHeader;