import { useNavigate } from "react-router-dom";
import Header from "./Header";
import "./Paginas.css";

function Ayuda() {
  const navigate = useNavigate();

  return (
    <div style={{ paddingTop: "90px", flex: 1, display: "flex", flexDirection: "column" }}>
      <Header />

      <main className="pagina-main">
        <div className="pagina-contenido">
          <div className="pagina-icono">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
              fill="none" stroke="currentColor" strokeWidth="1.4"
              strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </div>
          <h2 className="pagina-titulo">Ayuda</h2>
          <p className="pagina-descripcion">
            Encuentra respuestas a tus preguntas frecuentes y asistencia sobre el portal. Próximamente disponible.
          </p>

          <button className="pagina-btn-volver" onClick={() => navigate("/home")}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
              fill="none" stroke="currentColor" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Volver al inicio
          </button>
        </div>
      </main>
    </div>
  );
}

export default Ayuda;