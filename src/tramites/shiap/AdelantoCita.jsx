import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../Header";
import "../../Paginas.css";
import "./AdelantoCita.css";

/* ── Validaciones ────────────────────────────────────────────── */
function validarDNI(dni) {
  const letras = "TRWAGMYFPDXBNJZSQVHLCKE";
  const re = /^\d{8}[A-Z]$/i;
  if (!re.test(dni)) return false;
  const num = parseInt(dni.slice(0, 8), 10);
  return dni[8].toUpperCase() === letras[num % 23];
}
function validarNIE(nie) {
  const re = /^[XYZ]\d{7}[A-Z]$/i;
  if (!re.test(nie)) return false;
  const letras = "TRWAGMYFPDXBNJZSQVHLCKE";
  const mapa = { X: "0", Y: "1", Z: "2" };
  const num = parseInt(mapa[nie[0].toUpperCase()] + nie.slice(1, 8), 10);
  return nie[8].toUpperCase() === letras[num % 23];
}
function validarPasaporte(p) { return /^[A-Z0-9]{6,9}$/i.test(p); }
function validarDocumento(tipo, valor) {
  if (!valor) return null;
  switch (tipo) {
    case "DNI": return validarDNI(valor) ? null : "DNI inválido (8 dígitos + letra correcta)";
    case "NIE": return validarNIE(valor) ? null : "NIE inválido (X/Y/Z + 7 dígitos + letra correcta)";
    case "Pasaporte": return validarPasaporte(valor) ? null : "Pasaporte inválido (6-9 caracteres alfanuméricos)";
    default: return null;
  }
}
function validarMovil(tipo, valor) {
  if (!valor) return null;
  if (tipo === "español") return /^[67]\d{8}$/.test(valor) ? null : "Móvil español: debe empezar por 6 o 7 y tener 9 dígitos";
  return /^\+\d{7,15}$/.test(valor) ? null : "Formato internacional: +[código país][número] (ej. +33612345678)";
}
function validarTelefono(tipo, valor) {
  if (!valor) return null;
  if (tipo === "español") return /^[89]\d{8}$/.test(valor) ? null : "Teléfono fijo español: debe empezar por 8 o 9 y tener 9 dígitos";
  return /^\+\d{7,15}$/.test(valor) ? null : "Formato internacional: +[código país][número]";
}
function validarEmail(email) {
  if (!email) return null;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? null : "Correo electrónico no válido";
}
function validarCP(cp) {
  if (!cp) return null;
  return /^\d{5}$/.test(cp) ? null : "El código postal debe tener 5 dígitos";
}

/* ── Componentes auxiliares ──────────────────────────────────── */
function RadioGroup({ name, options, value, onChange }) {
  return (
    <div className="ac-radio-group">
      {options.map((op) => (
        <label key={op} className={`ac-radio-label ${value === op ? "ac-radio-label--active" : ""}`}>
          <input type="radio" name={name} value={op} checked={value === op} onChange={() => onChange(op)} />
          {op}
        </label>
      ))}
    </div>
  );
}

function Field({ label, required, error, children, hint }) {
  return (
    <div className={`ac-field ${error ? "ac-field--error" : ""}`}>
      <label className="ac-label">
        {label}
        {required && <span className="ac-required">*</span>}
        {!required && <span className="ac-optional"> (opcional)</span>}
      </label>
      {hint && <span className="ac-hint">{hint}</span>}
      {children}
      {error && <span className="ac-error-msg">{error}</span>}
    </div>
  );
}

/* ── Modal genérico de confirmación ─────────────────────────── */
function ModalConfirmacion({ titulo, mensaje, onConfirmar, onCancelar }) {
  return (
    <div className="ac-modal-overlay" onClick={onCancelar}>
      <div className="ac-modal ac-modal--confirmacion" onClick={(e) => e.stopPropagation()}>
        <div className="ac-modal-confirmacion-icono">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" strokeWidth="2.5" />
          </svg>
        </div>
        <h3 className="ac-modal-confirmacion-titulo">{titulo}</h3>
        <p className="ac-modal-confirmacion-texto">{mensaje}</p>
        <div className="ac-modal-confirmacion-acciones">
          <button type="button" className="ac-modal-confirmacion-btn ac-modal-confirmacion-btn--no" onClick={onCancelar}>
            No
          </button>
          <button type="button" className="ac-modal-confirmacion-btn ac-modal-confirmacion-btn--si" onClick={onConfirmar}>
            Sí
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Modal instrucciones ─────────────────────────────────────── */
function ModalInstrucciones({ onCerrar }) {
  return (
    <div className="ac-modal-overlay" onClick={onCerrar}>
      <div className="ac-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ac-modal-cabecera">
          <h3 className="ac-modal-titulo">Instrucciones de la solicitud de Adelanto de Cita</h3>
          <button className="ac-modal-cerrar" onClick={onCerrar} aria-label="Cerrar">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        <div className="ac-modal-cuerpo">
          <p className="ac-modal-pregunta">¿QUÉ NECESITO PARA REALIZAR LA SOLICITUD DE ADELANTO DE CITA?</p>
          <p>Tiene que entregar la siguiente documentación y este formulario debidamente rellenado.</p>
          <p className="ac-modal-subtitulo">Si usted es el paciente:</p>
          <ul><li>Original y copia del DNI (pasaporte o NIE).</li></ul>
          <p className="ac-modal-subtitulo">Si usted es el familiar o representante del paciente:</p>
          <ul>
            <li>Autorización firmada del paciente en la que conste lo que solicita o documentación que acredite la representación, con los datos del paciente y los de la persona autorizada.</li>
            <li>Original y copia del DNI (pasaporte o NIE) del representante y copia del DNI (pasaporte o NIE) del paciente.</li>
          </ul>
          <p>Los datos personales recogidos en este formulario serán tratados con la finalidad de gestionar y atender su solicitud, de conformidad con la Ley Orgánica 3/2018, de 5 de diciembre, de Protección de Datos Personales y garantía de los derechos digitales.</p>
          <p className="ac-modal-importante">
            EN CASO DE QUE SU CITA SEA ADELANTADA, ES MUY IMPORTANTE QUE USTED TENGA SUS DATOS PERSONALES ACTUALES EN EL SISTEMA INFORMÁTICO, PARA LO QUE DEBERÁ HABERLO COMUNICADO EN EL SERVICIO DE ADMISIÓN DE ESTE HOSPITAL.
          </p>
          <p>La solicitud de adelanto de cita será valorada por un médico especialista quien, tras su valoración clínica, decidirá proceder al adelanto de la misma, en cuyo caso, le será notificada la fecha de la nueva cita por las vías habituales de notificación de cita.</p>
          <p>En caso de que su cita no sea adelantada, se conservará su cita actual.</p>
          <p>Le recordamos que para consultar, modificar o anular una cita puede hacerlo a través de estas dos páginas web:</p>
          <ul>
            <li><a href="https://www.comunidad.madrid/hospital/clinicosancarlos/gestioncitas" target="_blank" rel="noreferrer">www.comunidad.madrid/hospital/clinicosancarlos/gestioncitas</a></li>
            <li>Registrándose en: <a href="https://www.comunidad.madrid/servicios/salud/mi-carpeta-salud" target="_blank" rel="noreferrer">www.comunidad.madrid/servicios/salud/mi-carpeta-salud</a></li>
          </ul>
          <strong className="ac-modal-nota">(*) En caso de autorizar a otra persona a gestionar/recoger esta información, deberá acompañar fotocopia del documento que acredite identidad del titular de la documentación clínica, y fotocopia y/o original del documento que acredite la representación.</strong>
        </div>
      </div>
    </div>
  );
}

/* ── Selector de servicio con búsqueda ───────────────────────── */
function SelectorServicio({ servicios, value, onChange, error, sinServicios, onRecargar, cargando }) {
  const [busqueda, setBusqueda] = useState("");
  const [abierto, setAbierto] = useState(false);
  const ref = useRef(null);
  const filtrados = servicios.filter((s) => s.toLowerCase().includes(busqueda.toLowerCase()));

  useEffect(() => {
    const handleClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setAbierto(false); };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div className="ac-selector-wrapper" ref={ref}>
      <div className="ac-selector-fila">
        <div className={`ac-selector-control ${abierto ? "ac-selector-control--abierto" : ""} ${error ? "ac-input--error" : ""} ${sinServicios ? "ac-selector-control--deshabilitado" : ""}`}
          onClick={() => { if (!sinServicios && !cargando) setAbierto(!abierto); }}>
          <span className={value && !sinServicios ? "ac-selector-valor" : "ac-selector-placeholder"}>
            {cargando ? "Cargando servicios…" : sinServicios ? "No hay servicios disponibles" : value || "Selecciona un servicio…"}
          </span>
          {cargando ? <div className="ac-spinner ac-spinner--small" /> : (
            <svg className={`ac-selector-chevron ${abierto ? "ac-selector-chevron--abierto" : ""}`} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>
          )}
        </div>
        {sinServicios && !cargando && (
          <button type="button" className="ac-btn-recargar" onClick={onRecargar} title="Reintentar">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" />
              <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
            </svg>
            Recargar
          </button>
        )}
      </div>
      {abierto && !sinServicios && (
        <div className="ac-selector-desplegable">
          <div className="ac-selector-busqueda-wrapper">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
            <input className="ac-selector-busqueda" type="text" placeholder="Buscar servicio…" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} onClick={(e) => e.stopPropagation()} autoFocus />
          </div>
          <ul className="ac-selector-lista">
            {filtrados.length === 0 ? <li className="ac-selector-vacio">Sin resultados</li> : filtrados.map((s) => (
              <li key={s} className={`ac-selector-opcion ${value === s ? "ac-selector-opcion--activa" : ""}`} onClick={() => { onChange(s); setBusqueda(""); setAbierto(false); }}>
                {value === s && <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>}
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/* ── Selector de parentesco ──────────────────────────────────── */
const PARENTESCO_OPCIONES = ["Representante Legal", "Representante Voluntario"];

function SelectorParentesco({ value, onChange, error }) {
  const [abierto, setAbierto] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setAbierto(false); };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div className="ac-selector-wrapper" ref={ref}>
      <div
        className={`ac-selector-control ${abierto ? "ac-selector-control--abierto" : ""} ${error ? "ac-input--error" : ""}`}
        onClick={() => setAbierto(!abierto)}
      >
        <span className={value ? "ac-selector-valor" : "ac-selector-placeholder"}>
          {value || "Selecciona el parentesco…"}
        </span>
        <svg className={`ac-selector-chevron ${abierto ? "ac-selector-chevron--abierto" : ""}`} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>
      </div>
      {abierto && (
        <div className="ac-selector-desplegable">
          <ul className="ac-selector-lista">
            {PARENTESCO_OPCIONES.map((op) => (
              <li key={op} className={`ac-selector-opcion ${value === op ? "ac-selector-opcion--activa" : ""}`}
                onClick={() => { onChange(op); setAbierto(false); }}>
                {value === op && <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>}
                {op}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/* ── Selector múltiple de fechas ─────────────────────────────── */
function SelectorFechas({ fechas, onChange, error }) {
  const hoy = new Date().toISOString().split("T")[0];
  const [inputFecha, setInputFecha] = useState("");

  const añadirFecha = (fecha) => {
    if (!fecha) return;
    if (fechas.includes(fecha)) return;
    onChange([...fechas, fecha]);
    setInputFecha("");
  };

  const eliminarFecha = (fecha) => onChange(fechas.filter((f) => f !== fecha));

  const formatearFecha = (iso) => {
    const [y, m, d] = iso.split("-");
    return `${d}/${m}/${y}`;
  };

  return (
    <div className="ac-fechas-wrapper">
      <div className="ac-fechas-input-fila">
        <input
          className={`ac-input ac-input-fecha ${error && fechas.length === 0 ? "ac-input--error" : ""}`}
          type="date"
          value={inputFecha}
          min={hoy}
          onChange={(e) => setInputFecha(e.target.value)}
        />
        <button
          type="button"
          className="ac-btn-otros-add"
          onClick={() => añadirFecha(inputFecha)}
          disabled={!inputFecha}
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Añadir
        </button>
      </div>
      {fechas.length > 0 && (
        <div className="ac-fechas-lista">
          <span className="ac-otros-lista-titulo">Fechas seleccionadas:</span>
          <div className="ac-fechas-chips">
            {fechas.map((f) => (
              <div key={f} className="ac-fecha-chip">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ac-fecha-chip-icon">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                <span>{formatearFecha(f)}</span>
                <button type="button" className="ac-fecha-chip-borrar" onClick={() => eliminarFecha(f)} title="Eliminar fecha">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Estado inicial representante ────────────────────────────── */
const repInicial = {
  nombre: "", apellido1: "", apellido2: "", fechaNacimiento: "",
  parentesco: "",
  tipoDoc: "DNI", documento: "", tipoMovil: "español", movil: "",
  tipoTelefono: "español", telefono: "",
};

/* ── Opciones de documentación ───────────────────────────────── */
const DOCS_OPCIONES = [
  "DNI/NIE/Pasaporte del Paciente",
  "DNI/NIE/Pasaporte del Representante",
  "Autorización",
  "Certificado Nacimiento",
  "Libro de Familia",
  "Certificado Defunción",
  "Sentencia de Divorcio",
  "Tutela Legal",
  "Otros",
];

/* ── Componente principal ────────────────────────────────────── */
function AdelantoCita() {
  const navigate = useNavigate();

  /* Estado paciente */
  const [form, setForm] = useState({
    nombre: "", apellido1: "", apellido2: "", fechaNacimiento: "",
    tipoDoc: "DNI", documento: "", email: "", localidad: "",
    domicilio: "", codigoPostal: "", provincia: "",
    tipoMovil: "español", movil: "", tipoTelefono: "español", telefono: "",
  });

  /* Estado representante */
  const [esRepresentante, setEsRepresentante] = useState("No");
  const [rep, setRep] = useState(repInicial);

  /* Estado solicitud */
  const [solicitud, setSolicitud] = useState({ servicio: "", fechasCita: [], motivo: "" });

  /* Estado documentación */
  const [docsSeleccionados, setDocsSeleccionados] = useState([]);
  const [otroTexto, setOtroTexto] = useState("");
  const [otrosDocumentos, setOtrosDocumentos] = useState([]);
  const [archivos, setArchivos] = useState([]);
  const [confirmacionDoc, setConfirmacionDoc] = useState(false);
  const archivoInputRef = useRef(null);

  /* Servicios */
  const [servicios, setServicios] = useState([]);
  const [cargandoServicios, setCargandoServicios] = useState(true);
  const [sinServicios, setSinServicios] = useState(false);

  /* UI */
  const [modalAbierto, setModalAbierto] = useState(false);
  const [modalConfirmEnviar, setModalConfirmEnviar] = useState(false);
  const [modalConfirmVolver, setModalConfirmVolver] = useState(false);
  const [errors, setErrors] = useState({});
  const [errorsRep, setErrorsRep] = useState({});
  const [errorsSolicitud, setErrorsSolicitud] = useState({});
  const [errorsDoc, setErrorsDoc] = useState({});
  const [enviado, setEnviado] = useState(false);

  /* ── Carga de servicios ── */
  const cargarServicios = async () => {
    setCargandoServicios(true); setSinServicios(false);
    try {
      const respuesta = await fetch("http://TU_BACKEND/tramites/adelanto-cita/servicios", { method: "POST", headers: { "Content-Type": "application/json" } });
      const resultado = await respuesta.json();
      if (!resultado.servicios || resultado.servicios.length === 0) { setSinServicios(true); setServicios([]); }
      else { setServicios(resultado.servicios); setSinServicios(false); }
    } catch { setSinServicios(true); setServicios([]); }
    finally { setCargandoServicios(false); }
  };
  useEffect(() => { cargarServicios(); }, []);

  /* ── Setters paciente ── */
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  const setRadio = (field) => (val) => setForm((f) => ({
    ...f, [field]: val,
    ...(field === "tipoDoc" ? { documento: "" } : {}),
    ...(field === "tipoMovil" ? { movil: "" } : {}),
    ...(field === "tipoTelefono" ? { telefono: "" } : {}),
  }));

  /* ── Setters representante ── */
  const setR = (field) => (e) => setRep((r) => ({ ...r, [field]: e.target.value }));
  const setRadioR = (field) => (val) => setRep((r) => ({
    ...r, [field]: val,
    ...(field === "tipoDoc" ? { documento: "" } : {}),
    ...(field === "tipoMovil" ? { movil: "" } : {}),
    ...(field === "tipoTelefono" ? { telefono: "" } : {}),
  }));

  /* ── Lógica documentación ── */
  const toggleDoc = (doc) => {
    setDocsSeleccionados((prev) =>
      prev.includes(doc) ? prev.filter((d) => d !== doc) : [...prev, doc]
    );
  };

  const añadirOtro = () => {
    const texto = otroTexto.trim();
    if (!texto) return;
    if (otrosDocumentos.includes(texto)) return;
    setOtrosDocumentos((prev) => [...prev, texto]);
    setOtroTexto("");
  };

  const eliminarOtro = (doc) => setOtrosDocumentos((prev) => prev.filter((d) => d !== doc));

  const handleArchivos = (e) => {
    const nuevos = Array.from(e.target.files).filter((f) => {
      const ext = f.name.split(".").pop().toLowerCase();
      return ext === "pdf" || ext === "jpg" || ext === "jpeg";
    });
    setArchivos((prev) => {
      const nombres = new Set(prev.map((f) => f.name));
      return [...prev, ...nuevos.filter((f) => !nombres.has(f.name))];
    });
    e.target.value = "";
  };

  const eliminarArchivo = (nombre) => setArchivos((prev) => prev.filter((f) => f.name !== nombre));

  /* ── Validaciones ── */
  function validate() {
    const e = {};
    if (!form.nombre.trim()) e.nombre = "Campo requerido";
    if (!form.apellido1.trim()) e.apellido1 = "Campo requerido";
    if (!form.apellido2.trim()) e.apellido2 = "Campo requerido";
    if (!form.fechaNacimiento) e.fechaNacimiento = "Campo requerido";
    if (!form.documento.trim()) { e.documento = "Campo requerido"; }
    else { const d = validarDocumento(form.tipoDoc, form.documento.trim().toUpperCase()); if (d) e.documento = d; }
    const em = validarEmail(form.email.trim()); if (em) e.email = em;
    if (!form.localidad.trim()) e.localidad = "Campo requerido";
    if (!form.domicilio.trim()) e.domicilio = "Campo requerido";
    if (!form.codigoPostal.trim()) { e.codigoPostal = "Campo requerido"; }
    else { const cp = validarCP(form.codigoPostal.trim()); if (cp) e.codigoPostal = cp; }
    if (!form.provincia.trim()) e.provincia = "Campo requerido";
    if (!form.movil.trim()) { e.movil = "Campo requerido"; }
    else { const m = validarMovil(form.tipoMovil, form.movil.trim()); if (m) e.movil = m; }
    if (form.telefono.trim()) { const t = validarTelefono(form.tipoTelefono, form.telefono.trim()); if (t) e.telefono = t; }
    return e;
  }

  function validateRep() {
    if (esRepresentante !== "Sí") return {};
    const e = {};
    if (!rep.nombre.trim()) e.nombre = "Campo requerido";
    if (!rep.apellido1.trim()) e.apellido1 = "Campo requerido";
    if (!rep.apellido2.trim()) e.apellido2 = "Campo requerido";
    if (!rep.fechaNacimiento) e.fechaNacimiento = "Campo requerido";
    if (!rep.parentesco) e.parentesco = "Campo requerido";
    if (!rep.documento.trim()) { e.documento = "Campo requerido"; }
    else { const d = validarDocumento(rep.tipoDoc, rep.documento.trim().toUpperCase()); if (d) e.documento = d; }
    if (!rep.movil.trim()) { e.movil = "Campo requerido"; }
    else { const m = validarMovil(rep.tipoMovil, rep.movil.trim()); if (m) e.movil = m; }
    if (rep.telefono.trim()) { const t = validarTelefono(rep.tipoTelefono, rep.telefono.trim()); if (t) e.telefono = t; }
    return e;
  }

  function validateSolicitud() {
    const e = {};
    if (!solicitud.servicio || sinServicios) e.servicio = "Campo requerido";
    if (solicitud.fechasCita.length === 0) e.fechaCita = "Debes añadir al menos una fecha";
    if (!solicitud.motivo.trim()) e.motivo = "Campo requerido";
    return e;
  }

  function validateDoc() {
    const e = {};
    if (docsSeleccionados.length === 0 && otrosDocumentos.length === 0)
      e.docs = "Debes seleccionar al menos un tipo de documentación";
    if (!confirmacionDoc)
      e.confirmacion = "Debes marcar esta casilla para continuar";
    return e;
  }

  function handleSubmitClick() {
    const errs = validate();
    const errsRep = validateRep();
    const errsSol = validateSolicitud();
    const errsDoc = validateDoc();
    setErrors(errs);
    setErrorsRep(errsRep);
    setErrorsSolicitud(errsSol);
    setErrorsDoc(errsDoc);
    if (
      Object.keys(errs).length === 0 &&
      Object.keys(errsRep).length === 0 &&
      Object.keys(errsSol).length === 0 &&
      Object.keys(errsDoc).length === 0
    ) {
      setModalConfirmEnviar(true);
    }
  }

  // Añade este estado al componente (junto a los otros useState):
const [errorEnvio, setErrorEnvio] = useState(null);
const [enviando, setEnviando] = useState(false);

async function handleConfirmarEnvio() {
  setModalConfirmEnviar(false);
  setEnviando(true);
  setErrorEnvio(null);
  try {
    const payload = {
      // Datos paciente
      nombre: form.nombre,
      apellido1: form.apellido1,
      apellido2: form.apellido2,
      fechaNacimiento: form.fechaNacimiento,
      tipoDoc: form.tipoDoc,
      documento: form.documento,
      email: form.email,
      domicilio: form.domicilio,
      localidad: form.localidad,
      provincia: form.provincia,
      codigoPostal: form.codigoPostal,
      tipoMovil: form.tipoMovil,
      movil: form.movil,
      tipoTelefono: form.tipoTelefono,
      telefono: form.telefono,
      esRepresentante,
      ...(esRepresentante === "Sí" ? { representante: rep } : {}),
      // Solicitud
      solicitud: {
        servicio: solicitud.servicio,
        fechasCita: solicitud.fechasCita,
        motivo: solicitud.motivo,
      },
      // Documentación
      documentacion: {
        docsSeleccionados,
        otrosDocumentos,
      },
    };

    const respuesta = await fetch("http://localhost:3000/tramites/adelanto-cita", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!respuesta.ok) throw new Error(`Error ${respuesta.status}`);

    const resultado = await respuesta.json();
    if (!resultado.ok) throw new Error(resultado.mensaje ?? "Error desconocido");

    setEnviado(true);
  } catch (err) {
    console.error(err);
    setErrorEnvio("No se pudo enviar la solicitud. Inténtalo de nuevo más tarde.");
  } finally {
    setEnviando(false);
  }
}

  function handleVolverClick() {
    setModalConfirmVolver(true);
  }

  /* Placeholders dinámicos */
  const docPlaceholder = { DNI: "12345678A", NIE: "X1234567A", Pasaporte: "ABC123456" }[form.tipoDoc];
  const docPlaceholderRep = { DNI: "12345678A", NIE: "X1234567A", Pasaporte: "ABC123456" }[rep.tipoDoc];
  const movilHint = form.tipoMovil === "español" ? "9 dígitos, empieza por 6 o 7" : "Incluye el prefijo internacional (ej. +33…)";
  const telHint = form.tipoTelefono === "español" ? "9 dígitos, empieza por 8 o 9" : "Incluye el prefijo internacional (ej. +33…)";
  const movilHintRep = rep.tipoMovil === "español" ? "9 dígitos, empieza por 6 o 7" : "Incluye el prefijo internacional (ej. +33…)";
  const telHintRep = rep.tipoTelefono === "español" ? "9 dígitos, empieza por 8 o 9" : "Incluye el prefijo internacional (ej. +33…)";

  /* ── Confirmación enviado ── */
  if (enviado) {
    return (
      <div style={{ paddingTop: "90px", flex: 1, display: "flex", flexDirection: "column" }}>
        <Header />
        <main className="pagina-main">
          <div className="pagina-contenido ac-confirmacion">
            <div className="ac-confirmacion-icono">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </div>
            <h2 className="ac-confirmacion-titulo">Solicitud enviada</h2>
            <p className="ac-confirmacion-texto">Tu solicitud de adelanto de cita ha sido registrada correctamente. Nos pondremos en contacto contigo a la mayor brevedad posible.</p>
            <button className="pagina-btn-volver" onClick={() => navigate("/tramites")}>
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
              Volver a Trámites
            </button>
          </div>
        </main>
      </div>
    );
  }

  /* ── Formulario ── */
  return (
    <div style={{ paddingTop: "90px", flex: 1, display: "flex", flexDirection: "column" }}>
      <Header />
      {modalAbierto && <ModalInstrucciones onCerrar={() => setModalAbierto(false)} />}

      {modalConfirmEnviar && (
        <ModalConfirmacion
          titulo="Confirmación"
          mensaje="¿Estás seguro de que deseas enviar el formulario?"
          onConfirmar={handleConfirmarEnvio}
          onCancelar={() => setModalConfirmEnviar(false)}
        />
      )}

      {modalConfirmVolver && (
        <ModalConfirmacion
          titulo="Confirmación"
          mensaje="¿Estás seguro de que deseas volver? Se perderán los cambios no guardados."
          onConfirmar={() => navigate("/tramites")}
          onCancelar={() => setModalConfirmVolver(false)}
        />
      )}

      <main className="pagina-main">
        <div className="ac-contenedor">

          {/* Cabecera */}
          <div className="ac-cabecera">
            <div className="pagina-icono">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" /><polyline points="9 16 11 18 15 14" />
              </svg>
            </div>
            <div>
              <h2 className="ac-titulo">Adelanto de Cita</h2>
              <p className="ac-subtitulo">Rellena el formulario para solicitar el adelanto</p>
            </div>
          </div>

          <form className="ac-form" onSubmit={(e) => { e.preventDefault(); handleSubmitClick(); }} noValidate>

            {/* ── Sección 1: Datos personales ── */}
            <div className="ac-seccion">
              <h3 className="ac-seccion-titulo"><span className="ac-seccion-num">1</span>Datos personales</h3>
              <div className="ac-grid-2">
                <Field label="Nombre" required error={errors.nombre}>
                  <input className={`ac-input ${errors.nombre ? "ac-input--error" : ""}`} type="text" value={form.nombre} onChange={set("nombre")} placeholder="Introduce tu nombre" autoComplete="given-name" />
                </Field>
                <Field label="Primer apellido" required error={errors.apellido1}>
                  <input className={`ac-input ${errors.apellido1 ? "ac-input--error" : ""}`} type="text" value={form.apellido1} onChange={set("apellido1")} placeholder="Primer apellido" autoComplete="family-name" />
                </Field>
                <Field label="Segundo apellido" required error={errors.apellido2}>
                  <input className={`ac-input ${errors.apellido2 ? "ac-input--error" : ""}`} type="text" value={form.apellido2} onChange={set("apellido2")} placeholder="Segundo apellido" />
                </Field>
                <Field label="Fecha de nacimiento" required error={errors.fechaNacimiento}>
                  <input className={`ac-input ${errors.fechaNacimiento ? "ac-input--error" : ""}`} type="date" value={form.fechaNacimiento} onChange={set("fechaNacimiento")} max={new Date().toISOString().split("T")[0]} />
                </Field>
              </div>
              <Field label="Documento de identidad" required error={errors.documento}>
                <RadioGroup name="tipoDoc" options={["DNI", "NIE", "Pasaporte"]} value={form.tipoDoc} onChange={setRadio("tipoDoc")} />
                <input className={`ac-input ac-input--doc ${errors.documento ? "ac-input--error" : ""}`} type="text" value={form.documento} onChange={set("documento")} placeholder={docPlaceholder} maxLength={9} autoComplete="off" />
              </Field>
            </div>
            <br></br>
            {/* ── Sección 2: Contacto ── */}
            <div className="ac-seccion">
              <h3 className="ac-seccion-titulo"><span className="ac-seccion-num">2</span>Contacto</h3>
              <Field label="Correo electrónico" required={false} error={errors.email}>
                <input className={`ac-input ${errors.email ? "ac-input--error" : ""}`} type="email" value={form.email} onChange={set("email")} placeholder="ejemplo@correo.com" autoComplete="email" />
              </Field>
              <Field label="Teléfono móvil" required error={errors.movil} hint={movilHint}>
                <RadioGroup name="tipoMovil" options={["español", "internacional"]} value={form.tipoMovil} onChange={setRadio("tipoMovil")} />
                <input className={`ac-input ${errors.movil ? "ac-input--error" : ""}`} type="tel" value={form.movil} onChange={set("movil")} placeholder={form.tipoMovil === "español" ? "612345678" : "+33612345678"} autoComplete="tel" maxLength={form.tipoMovil === "español" ? 9 : 16} />
              </Field>
              <Field label="Teléfono fijo" required={false} error={errors.telefono} hint={telHint}>
                <RadioGroup name="tipoTelefono" options={["español", "internacional"]} value={form.tipoTelefono} onChange={setRadio("tipoTelefono")} />
                <input className={`ac-input ${errors.telefono ? "ac-input--error" : ""}`} type="tel" value={form.telefono} onChange={set("telefono")} placeholder={form.tipoTelefono === "español" ? "912345678" : "+33912345678"} autoComplete="tel" maxLength={form.tipoTelefono === "español" ? 9 : 16} />
              </Field>
            </div>
            <br></br>
            {/* ── Sección 3: Domicilio ── */}
            <div className="ac-seccion">
              <h3 className="ac-seccion-titulo"><span className="ac-seccion-num">3</span>Domicilio</h3>
              <Field label="Domicilio" required error={errors.domicilio}>
                <input className={`ac-input ${errors.domicilio ? "ac-input--error" : ""}`} type="text" value={form.domicilio} onChange={set("domicilio")} placeholder="Calle, número, piso…" autoComplete="street-address" />
              </Field>
              <div className="ac-grid-3">
                <Field label="Localidad" required error={errors.localidad}>
                  <input className={`ac-input ${errors.localidad ? "ac-input--error" : ""}`} type="text" value={form.localidad} onChange={set("localidad")} placeholder="Madrid" autoComplete="address-level2" />
                </Field>
                <Field label="Provincia" required error={errors.provincia}>
                  <input className={`ac-input ${errors.provincia ? "ac-input--error" : ""}`} type="text" value={form.provincia} onChange={set("provincia")} placeholder="Madrid" autoComplete="address-level1" />
                </Field>
                <Field label="Código postal" required error={errors.codigoPostal}>
                  <input className={`ac-input ${errors.codigoPostal ? "ac-input--error" : ""}`} type="text" value={form.codigoPostal} onChange={set("codigoPostal")} placeholder="28001" maxLength={5} autoComplete="postal-code" />
                </Field>
              </div>
            </div>
            <br></br>
            {/* ── Sección 4: Representante ── */}
            <div className="ac-seccion">
              <h3 className="ac-seccion-titulo"><span className="ac-seccion-num">4</span>Datos del representante</h3>
              <p className="ac-rep-aviso">Cumplimentar en caso de que el solicitante no sea el paciente. Acreditar documentalmente identidad y representación.</p>
              <Field label="Actúo como representante del paciente" required={true}>
                <RadioGroup name="esRepresentante" options={["Sí", "No"]} value={esRepresentante}
                  onChange={(val) => { setEsRepresentante(val); if (val === "No") { setRep(repInicial); setErrorsRep({}); } }} />
              </Field>
              {esRepresentante === "Sí" && (
                <div className="ac-rep-formulario">
                  <div className="ac-grid-2">
                    <Field label="Nombre" required error={errorsRep.nombre}>
                      <input className={`ac-input ${errorsRep.nombre ? "ac-input--error" : ""}`} type="text" value={rep.nombre} onChange={setR("nombre")} placeholder="Nombre del representante" autoComplete="off" />
                    </Field>
                    <Field label="Primer apellido" required error={errorsRep.apellido1}>
                      <input className={`ac-input ${errorsRep.apellido1 ? "ac-input--error" : ""}`} type="text" value={rep.apellido1} onChange={setR("apellido1")} placeholder="Primer apellido" autoComplete="off" />
                    </Field>
                    <Field label="Segundo apellido" required error={errorsRep.apellido2}>
                      <input className={`ac-input ${errorsRep.apellido2 ? "ac-input--error" : ""}`} type="text" value={rep.apellido2} onChange={setR("apellido2")} placeholder="Segundo apellido" autoComplete="off" />
                    </Field>
                    <Field label="Fecha de nacimiento" required error={errorsRep.fechaNacimiento}>
                      <input className={`ac-input ${errorsRep.fechaNacimiento ? "ac-input--error" : ""}`} type="date" value={rep.fechaNacimiento} onChange={setR("fechaNacimiento")} max={new Date().toISOString().split("T")[0]} />
                    </Field>
                  </div>

                  {/* ── Parentesco ── */}
                  <Field label="Parentesco con el paciente" required error={errorsRep.parentesco}>
                    <SelectorParentesco
                      value={rep.parentesco}
                      onChange={(val) => setRep((r) => ({ ...r, parentesco: val }))}
                      error={errorsRep.parentesco}
                    />
                  </Field>

                  <Field label="Documento de identidad" required error={errorsRep.documento}>
                    <RadioGroup name="tipoDocRep" options={["DNI", "NIE", "Pasaporte"]} value={rep.tipoDoc} onChange={setRadioR("tipoDoc")} />
                    <input className={`ac-input ac-input--doc ${errorsRep.documento ? "ac-input--error" : ""}`} type="text" value={rep.documento} onChange={setR("documento")} placeholder={docPlaceholderRep} maxLength={9} autoComplete="off" />
                  </Field>
                  <Field label="Teléfono móvil" required error={errorsRep.movil} hint={movilHintRep}>
                    <RadioGroup name="tipoMovilRep" options={["español", "internacional"]} value={rep.tipoMovil} onChange={setRadioR("tipoMovil")} />
                    <input className={`ac-input ${errorsRep.movil ? "ac-input--error" : ""}`} type="tel" value={rep.movil} onChange={setR("movil")} placeholder={rep.tipoMovil === "español" ? "612345678" : "+33612345678"} autoComplete="off" maxLength={rep.tipoMovil === "español" ? 9 : 16} />
                  </Field>
                  <Field label="Teléfono fijo" required={false} error={errorsRep.telefono} hint={telHintRep}>
                    <RadioGroup name="tipoTelefonoRep" options={["español", "internacional"]} value={rep.tipoTelefono} onChange={setRadioR("tipoTelefono")} />
                    <input className={`ac-input ${errorsRep.telefono ? "ac-input--error" : ""}`} type="tel" value={rep.telefono} onChange={setR("telefono")} placeholder={rep.tipoTelefono === "español" ? "912345678" : "+33912345678"} autoComplete="off" maxLength={rep.tipoTelefono === "español" ? 9 : 16} />
                  </Field>
                </div>
              )}
            </div>
            <br></br>
            {/* ── Sección 5: Datos de la solicitud ── */}
            <div className="ac-seccion">
              <h3 className="ac-seccion-titulo">
                <span className="ac-seccion-num">5</span>
                Datos de la solicitud
                <button type="button" className="ac-btn-instrucciones" onClick={() => setModalAbierto(true)}>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                    <line x1="12" y1="17" x2="12.01" y2="17" strokeWidth="2.5" />
                  </svg>
                  Instrucciones
                </button>
              </h3>
              <Field label="Servicio al que se solicita el adelanto" required error={errorsSolicitud.servicio}>
                <SelectorServicio servicios={servicios} value={solicitud.servicio}
                  onChange={(val) => setSolicitud((s) => ({ ...s, servicio: val }))}
                  error={errorsSolicitud.servicio} sinServicios={sinServicios}
                  onRecargar={cargarServicios} cargando={cargandoServicios} />
              </Field>
              <Field label="Fecha/s de la/s cita/s que desea adelantar" required error={errorsSolicitud.fechaCita}
                hint="Selecciona una fecha y pulsa Añadir. Puedes agregar varias fechas.">
                <SelectorFechas
                  fechas={solicitud.fechasCita}
                  onChange={(fechas) => setSolicitud((s) => ({ ...s, fechasCita: fechas }))}
                  error={errorsSolicitud.fechaCita}
                />
              </Field>
              <Field label="Motivo de la solicitud" required error={errorsSolicitud.motivo}>
                <textarea className={`ac-textarea ${errorsSolicitud.motivo ? "ac-input--error" : ""}`} value={solicitud.motivo} onChange={(e) => setSolicitud((s) => ({ ...s, motivo: e.target.value }))} placeholder="Describe el motivo por el que solicitas el adelanto de la cita…" rows={5} />
              </Field>
            </div>
            <br></br>
            {/* ══ Sección 6: Documentación ══ */}
            <div className="ac-seccion">
              <h3 className="ac-seccion-titulo"><span className="ac-seccion-num">6</span>Documentación de la solicitud</h3>

              <p className="ac-rep-aviso">
                Deberás adjuntar la documentación marcada en la lista.
              </p>

              {/* ── Documentación que aporta ── */}
              <div className={`ac-field ${errorsDoc.docs ? "ac-field--error" : ""}`}>
                <label className="ac-label">
                  Documentación que aporta <span className="ac-required">*</span>
                </label>
                <div className="ac-doc-opciones">
                  {DOCS_OPCIONES.map((doc) => (
                    <button
                      key={doc}
                      type="button"
                      className={`ac-doc-chip ${docsSeleccionados.includes(doc) ? "ac-doc-chip--activo" : ""}`}
                      onClick={() => toggleDoc(doc)}
                    >
                      {docsSeleccionados.includes(doc) && (
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="ac-doc-chip-check">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      )}
                      {doc}
                    </button>
                  ))}
                </div>
                {errorsDoc.docs && <span className="ac-error-msg">{errorsDoc.docs}</span>}

                {/* Subformulario Otros */}
                {docsSeleccionados.includes("Otros") && (
                  <div className="ac-otros-wrapper">
                    <div className="ac-otros-input-fila">
                      <input
                        className="ac-input"
                        type="text"
                        value={otroTexto}
                        onChange={(e) => setOtroTexto(e.target.value)}
                        placeholder="Nombre del documento…"
                        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); añadirOtro(); } }}
                      />
                      <button type="button" className="ac-btn-otros-add" onClick={añadirOtro} disabled={!otroTexto.trim()}>
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                        </svg>
                        Añadir
                      </button>
                    </div>
                    {otrosDocumentos.length > 0 && (
                      <div className="ac-otros-lista">
                        <span className="ac-otros-lista-titulo">Otros documentos seleccionados:</span>
                        <ul className="ac-otros-ul">
                          {otrosDocumentos.map((od) => (
                            <li key={od} className="ac-otros-item">
                              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="ac-otros-item-icon">
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" />
                              </svg>
                              <span className="ac-otros-item-nombre">{od}</span>
                              <button type="button" className="ac-otros-item-borrar" onClick={() => eliminarOtro(od)} title="Eliminar">
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6" /><path d="M14 11v6" /><path d="M9 6V4h6v2" />
                                </svg>
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* ── Subir documentación ── */}
              <div className="ac-field">
                <label className="ac-label">
                  Subir documentación <span className="ac-optional"> (PDF o JPG)</span>
                </label>
                <div
                  className="ac-dropzone"
                  onClick={() => archivoInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const dt = { files: e.dataTransfer.files };
                    handleArchivos({ target: dt, currentTarget: dt });
                  }}
                >
                  <input
                    ref={archivoInputRef}
                    type="file"
                    accept=".pdf,.jpg,.jpeg"
                    multiple
                    style={{ display: "none" }}
                    onChange={handleArchivos}
                  />
                  <div className="ac-dropzone-icono">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="17 8 12 3 7 8" />
                      <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                  </div>
                  <p className="ac-dropzone-texto">
                    <span className="ac-dropzone-enlace">Haz clic para seleccionar</span> o arrastra tus archivos aquí
                  </p>
                  <p className="ac-dropzone-hint">Solo se admiten archivos PDF y JPG</p>

                  {archivos.length > 0 && (
                    <ul className="ac-archivos-lista" onClick={(e) => e.stopPropagation()}>
                      {archivos.map((f) => {
                        const ext = f.name.split(".").pop().toUpperCase();
                        const esPdf = ext === "PDF";
                        return (
                          <li key={f.name} className="ac-archivo-item">
                            <div className={`ac-archivo-badge ${esPdf ? "ac-archivo-badge--pdf" : "ac-archivo-badge--jpg"}`}>
                              {ext}
                            </div>
                            <span className="ac-archivo-nombre">{f.name}</span>
                            <button type="button" className="ac-archivo-borrar" onClick={() => eliminarArchivo(f.name)} title="Eliminar archivo">
                              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6" /><path d="M14 11v6" /><path d="M9 6V4h6v2" />
                              </svg>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>

              {/* ── Confirmación ── */}
              <div className={`ac-confirmacion-check-wrapper ${errorsDoc.confirmacion ? "ac-confirmacion-check-wrapper--error" : ""}`}>
                <label className="ac-check-label">
                  <input
                    type="checkbox"
                    className="ac-check-input"
                    checked={confirmacionDoc}
                    onChange={(e) => setConfirmacionDoc(e.target.checked)}
                  />
                  <span className="ac-check-box" />
                  <span className="ac-check-texto">
                    Confirmo que, en caso de adjuntar documentos, estos coinciden con los indicados previamente
                  </span>
                </label>
                {errorsDoc.confirmacion && <span className="ac-error-msg">{errorsDoc.confirmacion}</span>}
                <p className="ac-check-aviso">
                  <strong>Debe marcar esta casilla para validar su confirmación, incluso si no adjunta documentos.</strong>
                </p>
              </div>
            </div>
            <br></br>
            {/* ── Acciones ── */}
            <div className="ac-acciones">
              <button type="button" className="pagina-btn-volver" onClick={handleVolverClick}>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
                Volver a Trámites
              </button>
              <button type="submit" className="ac-btn-enviar">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
                Enviar solicitud
              </button>
            </div>

          </form>
        </div>
      </main>
    </div>
  );
}

export default AdelantoCita;
