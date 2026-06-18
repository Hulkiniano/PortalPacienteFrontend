
import { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';
import './Chat.css';

function MessageList({ mensajes, mostrandoTyping }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [mensajes, mostrandoTyping]);

  return (
    <div className="chat-messages" role="log" aria-live="polite">

      <div className="chat-fecha-sep">
        <span>Hoy</span>
      </div>

      {mensajes.map((mensaje) => (
        <MessageBubble key={mensaje.id} mensaje={mensaje} />
      ))}

      {mostrandoTyping && (
        <div className="msg-wrapper msg-wrapper--recibido">
          <div className="msg-typing" aria-label="El profesional está escribiendo">
            <span className="typing-dot" />
            <span className="typing-dot" />
            <span className="typing-dot" />
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}

export default MessageList;