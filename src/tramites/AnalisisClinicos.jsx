import { useNavigate } from "react-router-dom";
import Header from "../Header";
import "../Paginas.css";

function AnalisisClinicos() {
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
              <path d="M9 3v11.5a3.5 3.5 0 0 0 7 0V3" />
              <line x1="6" y1="3" x2="18" y2="3" />
            </svg>
          </div>
          <h2 className="pagina-titulo">Análisis Clínicos</h2>
          <p className="pagina-descripcion">
            Consulta y gestiona tus análisis clínicos. Próximamente disponible.
          </p>
          <button className="pagina-btn-volver" onClick={() => navigate("/tramites")}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
              fill="none" stroke="currentColor" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Volver a Trámites
          </button>
        </div>
      </main>
    </div>
  );
}

export default AnalisisClinicos;