import { useState } from 'react';
import { useNavigate } from "react-router-dom";
import './Login.css';
import HeaderLogin from "./HeaderLogin";
import { usePaciente } from "./PacienteContext";

function Login() {
  const [dni, setDni] = useState("");
  const [cipa, setCipa] = useState("");
  const [showAlert, setShowAlert] = useState(false);
  const navigate = useNavigate();
  const { setPaciente } = usePaciente();

  const handleSubmit = async () => {
    if (!dni || !cipa) {
      setShowAlert(true);
      return;
    }

    setPaciente({ dni, nombre: "", apellidos: "" });
    navigate("/home");

    /*
    try {
      const respuesta = await fetch("http://prueba:3000", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dni, cipa })
      });
      const resultado = await respuesta.json();
      if (resultado.respuesta) {
        setPaciente({ dni, nombre: "", apellidos: "" });
        navigate("/home");
      } else {
        setShowAlert(true);
        setDni("");
        setCipa("");
      }
    } catch (error) {
      console.error("Error:", error);
    }
    */
  };

  return (
    <>
      <HeaderLogin />

      {/* Alerta personalizada */}
      {showAlert && (
        <div className="custom-alert-overlay" onClick={() => setShowAlert(false)}>
          <div
            className="custom-alert-box"
            onClick={(e) => e.stopPropagation()}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="alertTitle"
          >
            <div className="custom-alert-icon">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="34" height="34">
                <path fillRule="evenodd" d="M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.4 3.003zM12 8.25a.75.75 0 01.75.75v3.75a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75zm0 8.25a.75.75 0 100-1.5.75.75 0 000 1.5z" clipRule="evenodd" />
              </svg>
            </div>
            <h5 id="alertTitle" className="custom-alert-title">Campos incompletos</h5>
            <p className="custom-alert-message">
              Por favor, rellena el <strong>DNI</strong> y el <strong>número CIPA</strong> antes de continuar.
            </p>
            <button className="custom-alert-btn" onClick={() => setShowAlert(false)}>
              Entendido
            </button>
          </div>
        </div>
      )}

      <section id="center">
        <div id="pantallaGen">
          <h2>Iniciar sesión</h2>
          <div id="datos">
            <h3>Documento de identidad</h3>
            <input
              type="text"
              value={dni}
              onChange={(e) => setDni(e.target.value)}
              placeholder="Escribe tu DNI"
            />
            <h3>Número cipa</h3>
            <input
              type="text"
              value={cipa}
              onChange={(e) => setCipa(e.target.value)}
              placeholder="Escribe tu número cipa"
            />
          </div>
          <button onClick={handleSubmit}>Entrar</button>
        </div>
      </section>
    </>
  );
}

export default Login;
