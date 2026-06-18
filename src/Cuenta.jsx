import { useNavigate } from "react-router-dom";
import Header from "./Header";
import "./Paginas.css";

function Cuenta() {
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
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
            </svg>
          </div>
          <h2 className="pagina-titulo">Tu cuenta</h2>
          <p className="pagina-descripcion">
            Aquí podrás consultar y editar tus datos personales. Próximamente disponible.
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

export default Cuenta;
