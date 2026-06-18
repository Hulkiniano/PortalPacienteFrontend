import './Chat.css';

function MessageBubble({ mensaje }) {
  const { tipo, texto, imagen, hora, estado } = mensaje;

  return (
    <div className={`msg-wrapper msg-wrapper--${tipo}`}>
      <div className={`msg-bubble msg-bubble--${tipo}`}>

        {imagen ? (
          <img
            src={imagen}
            alt="Imagen adjunta"
            className="msg-imagen"
          />
        ) : (
          <p className="msg-texto">{texto}</p>
        )}

        <div className="msg-meta">
          <span className="msg-hora">{hora}</span>
          {tipo === 'enviado' && (
            <span className={`msg-estado ${estado === 'leido' ? 'msg-estado--leido' : ''}`}>
              {estado === 'enviado' && '✓'}
              {estado === 'entregado' && '✓✓'}
              {estado === 'leido' && '✓✓'}
            </span>
          )}
        </div>

      </div>
    </div>
  );
}

export default MessageBubble;