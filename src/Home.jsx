import { useState, useEffect } from 'react';
import { useNavigate } from "react-router-dom";
import Header from "./Header";
import "./Home.css";
import { usePaciente } from "./PacienteContext";

function Home() {
  const navigate = useNavigate();
  const { paciente, setPaciente } = usePaciente();
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!paciente.dni) {
      navigate("/");
      return;
    }

    const fetchDatosPaciente = async () => {
      try {
        /*
        const respuesta = await fetch("http://prueba:3000/paciente/datos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ dni: paciente.dni })
        });
        const resultado = await respuesta.json();
        setPaciente(prev => ({ ...prev, nombre: resultado.nombre, apellidos: resultado.apellidos }));
        */
      } catch (err) {
        console.error("Error al obtener datos del paciente:", err);
        setError("No se pudieron cargar los datos del paciente.");
      } finally {
        setCargando(false);
      }
    };

    fetchDatosPaciente();
  }, [paciente.dni]);

  const tarjetas = [
    {
      titulo: "Mis citas",
      descripcion: "Consulta y solicitudes",
      ruta: "/citas",
      icono: (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
          fill="none" stroke="currentColor" strokeWidth="1.5"
          strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
          <line x1="8" y1="14" x2="8.01" y2="14" strokeWidth="2.5" />
          <line x1="12" y1="14" x2="12.01" y2="14" strokeWidth="2.5" />
          <line x1="16" y1="14" x2="16.01" y2="14" strokeWidth="2.5" />
          <line x1="8" y1="18" x2="8.01" y2="18" strokeWidth="2.5" />
          <line x1="12" y1="18" x2="12.01" y2="18" strokeWidth="2.5" />
        </svg>
      ),
      color: "#1a6fc4",
      colorLight: "#e8f1fb",
    },
    {
      titulo: "Trámites",
      descripcion: "Solicitudes administrativas",
      ruta: "/tramites",
      icono: (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
          fill="none" stroke="currentColor" strokeWidth="1.5"
          strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
          <polyline points="10 9 9 9 8 9" />
        </svg>
      ),
      color: "#2e8dd4",
      colorLight: "#dff0fb",
    },
    {
      titulo: "Ayuda",
      descripcion: "FAQs y contacto",
      ruta: "/ayuda",
      icono: (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
          fill="none" stroke="currentColor" strokeWidth="1.5"
          strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
          <line x1="12" y1="17" x2="12.01" y2="17" strokeWidth="2.5" />
        </svg>
      ),
      color: "#1a6fc4",
      colorLight: "#e8f1fb",
    },
    {
      titulo: "Chat",
      descripcion: "Comunicación con el doctor",
      ruta: "/chat",
      icono: (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
          fill="none" stroke="currentColor" strokeWidth="1.5"
          strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      ),
      color: "#2e8dd4",
      colorLight: "#dff0fb",
    },
  ];

  return (
    <div className="home-wrapper">
      <Header />

      <main className="home-main">
        {cargando && <p className="home-estado">Cargando datos...</p>}
        {error && <p className="home-estado home-error">{error}</p>}

        <div className="home-grid">
          {tarjetas.map((t) => (
            <button
              key={t.ruta}
              className="home-tarjeta"
              onClick={() => navigate(t.ruta)}
              style={{ "--tarjeta-color": t.color, "--tarjeta-light": t.colorLight }}
            >
              <div className="home-tarjeta-icono">
                {t.icono}
              </div>
              <div className="home-tarjeta-texto">
                <span className="home-tarjeta-titulo">{t.titulo}</span>
                <span className="home-tarjeta-desc">{t.descripcion}</span>
              </div>
              <div className="home-tarjeta-flecha">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
                  fill="none" stroke="currentColor" strokeWidth="2"
                  strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </div>
            </button>
          ))}
        </div>
      </main>
    </div>
  );
}

export default Home;
