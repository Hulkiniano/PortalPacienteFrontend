import { useNavigate, useLocation } from "react-router-dom";
import "./Header.css";
import { useState, useEffect, useRef } from "react";
import logo from "./assets/vite.svg";
import { usePaciente } from "./PacienteContext";

function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const { paciente, setPaciente } = usePaciente();
  const { nombre, apellidos } = paciente;
  const [menuAbierto, setMenuAbierto] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickFuera = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuAbierto(false);
      }
    };
    document.addEventListener("mousedown", handleClickFuera);
    return () => document.removeEventListener("mousedown", handleClickFuera);
  }, []);

  useEffect(() => {
    setMenuAbierto(false);
  }, [location.pathname]);

  const handleLogout = () => {
    setPaciente({ dni: "", nombre: "", apellidos: "" });
    navigate("/");
  };

  const irA = (ruta) => {
    setMenuAbierto(false);
    navigate(ruta);
  };

  return (
    <header className="header">
      <div className="header-left">
        {/* <img src={logo} alt="Logo" className="header-logo" /> */}
      </div>

      <h1 className="header-title">Portal Paciente</h1>

      <div className="header-right">
        <div className="header-menu-wrapper" ref={menuRef}>
          <button
            className={`header-icon-btn ${menuAbierto ? "activo" : ""}`}
            title={nombre ? `${nombre} ${apellidos}` : "Menú"}
            aria-label="Perfil de usuario"
            onClick={() => setMenuAbierto(!menuAbierto)}
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
              fill="none" stroke="currentColor" strokeWidth="1.6"
              strokeLinecap="round" strokeLinejoin="round" className="icon">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
            </svg>
            {nombre && (
              <span className="header-username d-none d-md-inline">{nombre} {apellidos}</span>
            )}
          </button>

          {menuAbierto && (
            <div className="header-dropdown">
              <button
                className={`header-dropdown-item ${location.pathname === "/cuenta" ? "activo" : ""}`}
                onClick={() => irA("/cuenta")}
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
                  fill="none" stroke="currentColor" strokeWidth="1.6"
                  strokeLinecap="round" strokeLinejoin="round" className="dropdown-icon">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
                </svg>
                Tu cuenta
              </button>

              <button
                className={`header-dropdown-item ${location.pathname === "/configuracion" ? "activo" : ""}`}
                onClick={() => irA("/configuracion")}
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
                  fill="none" stroke="currentColor" strokeWidth="1.6"
                  strokeLinecap="round" strokeLinejoin="round" className="dropdown-icon">
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                </svg>
                Configuración
              </button>

              <button
                className={`header-dropdown-item ${location.pathname === "/ayuda" ? "activo" : ""}`}
                onClick={() => irA("/ayuda")}
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
                  fill="none" stroke="currentColor" strokeWidth="1.6"
                  strokeLinecap="round" strokeLinejoin="round" className="dropdown-icon">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
                Ayuda
              </button>

              <button
                className={`header-dropdown-item header-dropdown-item--chat ${location.pathname === "/chat" ? "activo" : ""}`}
                onClick={() => irA("/chat")}
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
                  fill="none" stroke="currentColor" strokeWidth="1.6"
                  strokeLinecap="round" strokeLinejoin="round" className="dropdown-icon">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
                Chat
              </button>
            </div>
          )}
        </div>

        <button
          className="header-icon-btn header-logout-btn"
          onClick={handleLogout}
          title="Cerrar sesión"
          aria-label="Cerrar sesión"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth="1.6"
            strokeLinecap="round" strokeLinejoin="round" className="icon">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          <span className="btn-text d-none d-md-inline">Cerrar sesión</span>
        </button>
      </div>
    </header>
  );
}

export default Header;
