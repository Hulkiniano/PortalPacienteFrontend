import { useState } from 'react';
import { usePaciente } from '../PacienteContext';
import { useNavigate } from 'react-router-dom';
import Header from '../Header';
import ChatHeader from './ChatHeader';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import './Chat.css';

// ─── MOCK DATA ────────────────────────────────────────
// Cuando conectes el backend sustituye esto por una
// llamada a tu API REST y el hook de WebSocket

const CHAT_ACTIVO = true;

const MOCK_PROFESSIONAL = {
  nombre: 'Dr. Carlos Martínez',
  especialidad: 'Cardiología',
  hospital: 'Hospital Prueba',
  online: true,
};

const MOCK_MENSAJES_INICIALES = [
  {
    id: 1,
    tipo: 'recibido',
    texto: 'Buenos días. Le escribo para hacer un seguimiento de su medicación. ¿Cómo se ha encontrado esta semana?',
    hora: '09:14',
    estado: null,
  },
  {
    id: 2,
    tipo: 'enviado',
    texto: 'Buenos días, doctor. En general bien, aunque he notado alguna molestia leve en el pecho por las mañanas.',
    hora: '09:17',
    estado: 'leido',
  },
  {
    id: 3,
    tipo: 'recibido',
    texto: '¿La molestia es continua o aparece en momentos concretos? ¿Ha tomado la medicación con regularidad?',
    hora: '09:19',
    estado: null,
  },
  {
    id: 4,
    tipo: 'enviado',
    texto: 'Aparece sobre todo al levantarme, dura unos minutos y desaparece. Sí, tomo la medicación todos los días.',
    hora: '09:22',
    estado: 'leido',
  },
];

// ─── COMPONENTE PRINCIPAL ─────────────────────────────

function Chat() {
  const { paciente } = usePaciente();
  const navigate = useNavigate();
  const { nombre, apellidos } = paciente || {};
  const [mensajes, setMensajes] = useState(MOCK_MENSAJES_INICIALES);
  const [texto, setTexto] = useState('');
  const [mostrandoTyping, setMostrandoTyping] = useState(false);

  const enviarMensaje = () => {
    const textoTrim = texto.trim();
    if (!textoTrim) return;

    const nuevoId = Date.now();
    const hora = new Date().toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
    });

    setMensajes((prev) => [
      ...prev,
      { id: nuevoId, tipo: 'enviado', texto: textoTrim, hora, estado: 'enviado' },
    ]);
    setTexto('');

    // Simula: enviado → entregado → leido
    // Cuando integres WebSocket estos cambios vendrán del servidor
    setTimeout(() => {
      setMensajes((prev) =>
        prev.map((m) => m.id === nuevoId ? { ...m, estado: 'entregado' } : m)
      );
    }, 600);

    setTimeout(() => {
      setMensajes((prev) =>
        prev.map((m) => m.id === nuevoId ? { ...m, estado: 'leido' } : m)
      );
      setMostrandoTyping(true);
    }, 1400);

    // Respuesta automática de demo — eliminar con el backend real
    setTimeout(() => {
      setMostrandoTyping(false);
      const respuestas = [
        'De acuerdo, lo tenemos en cuenta.',
        'Gracias por la información. Lo revisaré.',
        'Perfecto, le mantendremos informado.',
      ];
      setMensajes((prev) => [
        ...prev,
        {
          id: Date.now(),
          tipo: 'recibido',
          texto: respuestas[Math.floor(Math.random() * respuestas.length)],
          hora: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
          estado: null,
        },
      ]);
    }, 3500);
  };

  const enviarImagen = (file) => {
    const url = URL.createObjectURL(file);
    const nuevoId = Date.now();
    const hora = new Date().toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
    });

    setMensajes((prev) => [
      ...prev,
      { id: nuevoId, tipo: 'enviado', imagen: url, hora, estado: 'enviado' },
    ]);

    setTimeout(() => {
      setMensajes((prev) =>
        prev.map((m) => m.id === nuevoId ? { ...m, estado: 'entregado' } : m)
      );
    }, 600);

    setTimeout(() => {
      setMensajes((prev) =>
        prev.map((m) => m.id === nuevoId ? { ...m, estado: 'leido' } : m)
      );
    }, 1800);
  };

  // ─── CHAT NO ACTIVO ───────────────────────────────────
  if (!CHAT_ACTIVO) {
    return (
      <div style={{ paddingTop: '90px', flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Header />
        <main className="pagina-main">
          <div className="pagina-contenido">
            <div className="pagina-icono">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="1.4" aria-hidden="true">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </div>
            <h2 className="pagina-titulo">Chat no disponible</h2>
            <p className="pagina-descripcion">
              El chat estará disponible cuando su profesional sanitario lo active.
              Recibirá una notificación en cuanto pueda comunicarse.
            </p>
            <button className="pagina-btn-volver" onClick={() => navigate('/home')}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="2" aria-hidden="true">
                <polyline points="15 18 9 12 15 6" />
              </svg>
              Volver al inicio
            </button>
          </div>
        </main>
      </div>
    );
  }

  // ─── CHAT ACTIVO ──────────────────────────────────────
  return (
    <div style={{ paddingTop: '90px', flex: 1, display: 'flex', flexDirection: 'column' }}>
      <Header nombre={nombre} apellidos={apellidos} />
      <main className="chat-main">
        <div className="chat-container">

          <ChatHeader
            nombre={MOCK_PROFESSIONAL.nombre}
            especialidad={MOCK_PROFESSIONAL.especialidad}
            hospital={MOCK_PROFESSIONAL.hospital}
            online={MOCK_PROFESSIONAL.online}
          />

          <MessageList
            mensajes={mensajes}
            mostrandoTyping={mostrandoTyping}
          />

          <MessageInput
            texto={texto}
            onTextoChange={setTexto}
            onEnviar={enviarMensaje}
            onImagenSeleccionada={enviarImagen}
          />

        </div>
      </main>
    </div>
  );
}

export default Chat;