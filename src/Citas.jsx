import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "./Header";
import { usePaciente } from "./PacienteContext";
import "./Citas.css";

function Citas() {
  const navigate = useNavigate();
  const { paciente } = usePaciente();

  const [proximasCitas, setProximasCitas] = useState([]);
  const [masCitas, setMasCitas] = useState([]);
  const [citaExpandida, setCitaExpandida] = useState(null);
  const [detalles, setDetalles] = useState({});
  const [cargandoDetalles, setCargandoDetalles] = useState(null);
  const [verMas, setVerMas] = useState(false);
  const [cargandoProximas, setCargandoProximas] = useState(true);
  const [cargandoMas, setCargandoMas] = useState(false);
  const [errorProximas, setErrorProximas] = useState(false);
  const [errorMas, setErrorMas] = useState(false);

  // Carga las 4 próximas citas al montar
  useEffect(() => {
    const fetchProximas = async () => {
      setCargandoProximas(true);
      setErrorProximas(false);
      try {
        const respuesta = await fetch("http://TU_BACKEND/citas/proximas", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ dni: paciente.dni }),
        });
        const resultado = await respuesta.json();
        // Ordena por fecha+hora ascendente (más próxima primero)
        const ordenadas = resultado.sort(
          (a, b) => new Date(a.fechaHora) - new Date(b.fechaHora)
        );
        setProximasCitas(ordenadas.slice(0, 4));
      } catch (err) {
        console.error(err);
        setErrorProximas(true);
      } finally {
        setCargandoProximas(false);
      }
    };

    fetchProximas();
  }, [paciente.dni]);

  // Carga las 20 citas al pulsar "Ver más"
  const handleVerMas = async () => {
    if (masCitas.length > 0) {
      setVerMas(true);
      return;
    }
    setCargandoMas(true);
    setErrorMas(false);
    try {
      const respuesta = await fetch("http://TU_BACKEND/citas/historial", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dni: paciente.dni }),
      });
      const resultado = await respuesta.json();
      // Ordena por fecha+hora descendente (más reciente primero)
      const ordenadas = resultado.sort(
        (a, b) => new Date(b.fechaHora) - new Date(a.fechaHora)
      );
      setMasCitas(ordenadas.slice(0, 20));
      setVerMas(true);
    } catch (err) {
      console.error(err);
      setErrorMas(true);
    } finally {
      setCargandoMas(false);
    }
  };

  // Expande/colapsa una cita y carga sus detalles si no los tiene
  const handleExpandir = async (id) => {
    if (citaExpandida === id) {
      setCitaExpandida(null);
      return;
    }
    setCitaExpandida(id);
    if (detalles[id]) return;

    setCargandoDetalles(id);
    try {
      const respuesta = await fetch("http://TU_BACKEND/citas/detalle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idCita: id }),
      });
      const resultado = await respuesta.json();
      setDetalles((prev) => ({ ...prev, [id]: resultado }));
    } catch (err) {
      console.error(err);
      setDetalles((prev) => ({ ...prev, [id]: { error: true } }));
    } finally {
      setCargandoDetalles(null);
    }
  };

  const formatearFecha = (fechaHora) => {
    const fecha = new Date(fechaHora);
    return fecha.toLocaleDateString("es-ES", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatearHora = (fechaHora) => {
    const fecha = new Date(fechaHora);
    return fecha.toLocaleTimeString("es-ES", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const TarjetaCita = ({ cita }) => {
    const expandida = citaExpandida === cita.id;
    const detalleCita = detalles[cita.id];
    const cargando = cargandoDetalles === cita.id;

    return (
      <div
        className={`cita-tarjeta ${expandida ? "cita-tarjeta--expandida" : ""}`}
        onClick={() => handleExpandir(cita.id)}
      >
        <div className="cita-tarjeta-cabecera">
          <div className="cita-tarjeta-izq">
            <div className="cita-icono">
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
            </div>
            <div className="cita-info">
              <span className="cita-servicio">{cita.servicio}</span>
              <span className="cita-fecha">{formatearFecha(cita.fechaHora)}</span>
              <span className="cita-meta">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
                  fill="none" stroke="currentColor" strokeWidth="1.8"
                  strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                {formatearHora(cita.fechaHora)}
                <span className="cita-meta-sep">·</span>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
                  fill="none" stroke="currentColor" strokeWidth="1.8"
                  strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                {cita.ubicacion}
              </span>
            </div>
          </div>
          <div className={`cita-chevron ${expandida ? "cita-chevron--abierto" : ""}`}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
              fill="none" stroke="currentColor" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>
        </div>

        {expandida && (
          <div className="cita-detalles" onClick={(e) => e.stopPropagation()}>
            <div className="cita-detalles-separador" />
            {cargando && (
              <div className="cita-detalles-cargando">
                <div className="citas-spinner" />
                <span>Cargando detalles...</span>
              </div>
            )}
            {!cargando && detalleCita?.error && (
              <p className="cita-detalles-error">No se pudieron cargar los detalles.</p>
            )}
            {!cargando && detalleCita && !detalleCita.error && (
              <div className="cita-detalles-contenido">
                <div className="cita-detalle-fila">
                  <span className="cita-detalle-label">Médico</span>
                  <span className="cita-detalle-valor">
                    {detalleCita.nombreMedico} {detalleCita.apellidosMedico}
                  </span>
                </div>
                <div className="cita-detalle-fila">
                  <span className="cita-detalle-label">Descripción</span>
                  <span className="cita-detalle-valor">{detalleCita.descripcion}</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div style={{ paddingTop: "90px", flex: 1, display: "flex", flexDirection: "column" }}>
      <Header />

      <main className="citas-main">
        <div className="citas-contenedor">

          {/* Cabecera de sección */}
          <div className="citas-cabecera">
            <div className="pagina-icono">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="1.4"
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
            </div>
            <div>
              <h2 className="citas-titulo">Mis citas</h2>
              <p className="citas-subtitulo">Próximas citas programadas</p>
            </div>
          </div>

          {/* Estado: cargando próximas */}
          {cargandoProximas && (
            <div className="citas-estado-carga">
              <div className="citas-spinner" />
              <span>Cargando tus citas...</span>
            </div>
          )}

          {/* Estado: error próximas */}
          {!cargandoProximas && errorProximas && (
            <div className="citas-error-tarjeta">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="1.5"
                strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" strokeWidth="2.5" />
              </svg>
              <div>
                <span className="citas-error-titulo">Error al conectarse con el servidor</span>
                <span className="citas-error-desc">No se han podido cargar tus citas. Inténtalo de nuevo más tarde.</span>
              </div>
            </div>
          )}

          {/* Lista próximas citas */}
          {!cargandoProximas && !errorProximas && (
            <>
              {proximasCitas.length === 0 ? (
                <div className="citas-vacias">
                  <span>No tienes citas próximas programadas.</span>
                </div>
              ) : (
                <div className="citas-lista">
                  {proximasCitas.map((cita) => (
                    <TarjetaCita key={cita.id} cita={cita} />
                  ))}
                </div>
              )}

              {/* Botón Ver más */}
              {!verMas && (
                <div className="citas-ver-mas-wrapper">
                  {cargandoMas ? (
                    <div className="citas-estado-carga">
                      <div className="citas-spinner" />
                      <span>Cargando historial...</span>
                    </div>
                  ) : errorMas ? (
                    <div className="citas-error-tarjeta">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
                        fill="none" stroke="currentColor" strokeWidth="1.5"
                        strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" strokeWidth="2.5" />
                      </svg>
                      <div>
                        <span className="citas-error-titulo">Error al conectarse con el servidor</span>
                        <span className="citas-error-desc">No se ha podido cargar el historial. Inténtalo de nuevo más tarde.</span>
                      </div>
                    </div>
                  ) : (
                    <button className="citas-btn-ver-mas" onClick={handleVerMas}>
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
                        fill="none" stroke="currentColor" strokeWidth="2"
                        strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                      Ver más citas
                    </button>
                  )}
                </div>
              )}

              {/* Lista historial */}
              {verMas && masCitas.length > 0 && (
                <>
                  <div className="citas-seccion-titulo">
                    <span>Historial de citas</span>
                  </div>
                  <div className="citas-lista">
                    {masCitas.map((cita) => (
                      <TarjetaCita key={cita.id} cita={cita} />
                    ))}
                  </div>
                </>
              )}
            </>
          )}

          {/* Botón volver */}
          <div className="citas-volver-wrapper">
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

export default Citas;