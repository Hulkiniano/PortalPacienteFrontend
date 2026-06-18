import { useRef } from 'react';
import './Chat.css';

function MessageInput({ texto, onTextoChange, onEnviar, onImagenSeleccionada }) {
  const fileInputRef = useRef(null);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onEnviar();
    }
  };

  const handleTextareaInput = (e) => {
    onTextoChange(e.target.value);
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 96)}px`;
  };

  const handleImagenChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    onImagenSeleccionada(file);
    e.target.value = '';
  };

  return (
    <div className="chat-input-area">

      <button
        className="chat-btn-adj"
        onClick={() => fileInputRef.current?.click()}
        title="Adjuntar imagen"
        aria-label="Adjuntar imagen"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="2" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
      </button>

      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        onChange={handleImagenChange}
        style={{ display: 'none' }}
      />

      <textarea
        className="chat-textarea"
        placeholder="Escribe un mensaje... (Intro para enviar)"
        value={texto}
        onChange={handleTextareaInput}
        onKeyDown={handleKeyDown}
        rows={1}
        aria-label="Campo de mensaje"
      />

      <button
        className="chat-btn-enviar"
        onClick={onEnviar}
        disabled={!texto.trim()}
        title="Enviar mensaje"
        aria-label="Enviar mensaje"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="2.2" aria-hidden="true">
          <line x1="22" y1="2" x2="11" y2="13" />
          <polygon points="22 2 15 22 11 13 2 9 22 2" />
        </svg>
      </button>

    </div>
  );
}

export default MessageInput;
