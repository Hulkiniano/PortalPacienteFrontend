import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "./Header";
import "./Tramites.css";
import "./Paginas.css";

const shiapOpciones = [
  {
    label: "Adelanto de Cita",
    ruta: "/tramites/shiap/adelanto-cita",
    icono: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
        fill="none" stroke="currentColor" strokeWidth="1.5"
        strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
        <polyline points="9 16 11 18 15 14" />
      </svg>
    ),
  },
  {
    label: "Segunda Opinión",
    ruta: "/tramites/shiap/segunda-opinion",
    icono: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
        fill="none" stroke="currentColor" strokeWidth="1.5"
        strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        <line x1="9" y1="10" x2="15" y2="10" />
        <line x1="12" y1="7" x2="12" y2="13" />
      </svg>
    ),
  },
  {
    label: "Cesión de Muestras",
    ruta: "/tramites/shiap/cesion-muestras",
    icono: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
        fill="none" stroke="currentColor" strokeWidth="1.5"
        strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 3v10.5a2.5 2.5 0 0 0 5 0V3" />
        <line x1="4" y1="3" x2="11" y2="3" />
        <path d="M5 11h5" strokeWidth="1" />
        <polyline points="12 12 15 12 14 11" />
        <polyline points="15 12 14 13" />
        <path d="M16 3v10.5a2.5 2.5 0 0 0 5 0V3" />
        <line x1="15" y1="3" x2="22" y2="3" />
      </svg>
    ),
  },
  {
    label: "Informes Médicos, Documentación Clínica y derechos (SOPLAR)",
    ruta: "/tramites/shiap/soplar",
    icono: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
        fill="none" stroke="currentColor" strokeWidth="1.5"
        strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
      </svg>
    ),
  },
];

const servicios = [
  {
    id: "shiap",
    label: "SHIAP",
    icono: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
        fill="none" stroke="currentColor" strokeWidth="1.5"
        strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
    tieneSubmenu: true,
  },
  {
    id: "admision",
    label: "Admisión",
    ruta: "/tramites/admision",
    icono: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
        fill="none" stroke="currentColor" strokeWidth="1.5"
        strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
    tieneSubmenu: false,
  },
  {
    id: "analisis",
    label: "Análisis Clínicos",
    ruta: "/tramites/analisis-clinicos",
    icono: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
        fill="none" stroke="currentColor" strokeWidth="1.5"
        strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 3v11.5a3.5 3.5 0 0 0 7 0V3" />
        <line x1="6" y1="3" x2="18" y2="3" />
      </svg>
    ),
    tieneSubmenu: false,
  },
];

function Tramites() {
  const navigate = useNavigate();
  const [desplegableAbierto, setDesplegableAbierto] = useState(null);

  const handleServicio = (servicio) => {
    if (servicio.tieneSubmenu) {
      setDesplegableAbierto(
        desplegableAbierto === servicio.id ? null : servicio.id
      );
    } else {
      navigate(servicio.ruta);
    }
  };

  return (
    <div style={{ paddingTop: "90px", flex: 1, display: "flex", flexDirection: "column" }}>
      <Header />

      <main className="tramites-main">
        <div className="tramites-contenedor">

          {/* Cabecera */}
          <div className="tramites-cabecera">
            <div className="pagina-icono">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="1.4"
                strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
                <polyline points="10 9 9 9 8 9" />
              </svg>
            </div>
            <div>
              <h2 className="tramites-titulo">Trámites</h2>
              <p className="tramites-subtitulo">Solicitudes administrativas</p>
            </div>
          </div>

          {/* Lista de servicios */}
          <div className="tramites-lista">
            {servicios.map((servicio) => (
              <div key={servicio.id} className="tramites-grupo">

                {/* Fila principal */}
                <button
                  className={`tramites-fila ${desplegableAbierto === servicio.id ? "tramites-fila--activa" : ""}`}
                  onClick={() => handleServicio(servicio)}
                >
                  <div className="tramites-fila-izq">
                    <div className="tramites-icono">{servicio.icono}</div>
                    <span className="tramites-label">{servicio.label}</span>
                  </div>
                  <div className={`tramites-chevron ${desplegableAbierto === servicio.id ? "tramites-chevron--abierto" : ""}`}>
                    {servicio.tieneSubmenu ? (
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
                        fill="none" stroke="currentColor" strokeWidth="2"
                        strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
                        fill="none" stroke="currentColor" strokeWidth="2"
                        strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    )}
                  </div>
                </button>

                {/* Submenú SHIAP */}
                {servicio.tieneSubmenu && desplegableAbierto === servicio.id && (
                  <div className="tramites-submenu">
                    {shiapOpciones.map((opcion) => (
                      <button
                        key={opcion.ruta}
                        className="tramites-submenu-fila"
                        onClick={() => navigate(opcion.ruta)}
                      >
                        <div className="tramites-submenu-icono">{opcion.icono}</div>
                        <span className="tramites-submenu-label">{opcion.label}</span>
                        <div className="tramites-submenu-flecha">
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
                            fill="none" stroke="currentColor" strokeWidth="2"
                            strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="9 18 15 12 9 6" />
                          </svg>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

              </div>
            ))}
          </div>

          {/* Botón volver */}
          <div className="tramites-volver-wrapper">
            <button className="pagina-btn-volver" onClick={() => navigate("/home")}>
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="2"
                strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
              Volver al inicio
            </button>
          </div>

        </div>
      </main>
    </div>
  );
}

export default Tramites;
