import { useNavigate } from "react-router-dom";
import Header from "../Header";
import "../Paginas.css";

function Admision() {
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
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <h2 className="pagina-titulo">Admisión</h2>
          <p className="pagina-descripcion">
            Gestiona tus trámites de admisión. Próximamente disponible.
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

export default Admision;