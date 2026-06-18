import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../Header";
import "../../Paginas.css";
import "./SegundaOpinion.css";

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
          <h3 className="ac-modal-titulo">Instrucciones de la solicitud de Informes Médicos, Documentación Clínica y Derechos (SOPLAR)</h3>
          <button className="ac-modal-cerrar" onClick={onCerrar} aria-label="Cerrar">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        <div className="ac-modal-cuerpo">
          <p className="ac-modal-pregunta">POR SU INTERÉS, ANTES DE ENVIAR EL FORMULARIO, LEA ATENTAMENTE ESTA INFORMACIÓN</p>
          <p>El plazo para responder la presente solicitud será de 1 mes, pudiendo prorrogarse a 2 meses en caso de especial complejidad.</p>
          <p>Le informamos que, la documentación clínica solicitada deberá ser retirada en un plazo de 6 meses desde su solicitud, si no, será destruida.</p>
          <i className="ac-modal-nota">Le informamos que sus datos personales serán tratados con la finalidad de gestionar y atender su solicitud, y serán conservados durante los años necesarios para cumplir con la normativa vigente aplicable. El Responsable del Tratamiento es el Hospital Clínico San Carlos, cuyo delegado de protección de Datos (DPD) es el "Comité DPD de la Consejería de Sanidad de la Comunidad de Madrid" con dirección en Calle Melchor Fernández Almagro nº1 Madrid 28029. La base jurídica que legitima el tratamiento es la Ley Orgánica 3/2018, de 5 de diciembre, de Protección de Datos Personales y garantía de los derechos digitales (LOPDGDD), así como el Reglamento (UE) 2016/679 del Parlamento Europeo y del Consejo de 27 de abril de 2016 relativo a la protección de las personas físicas en lo que respecta al tratamiento de datos personales y a la libre circulación de estos datos y por el que se deroga la Directiva 95/46/CE (RGPD). Sus datos no serán cedidos, salvo en los casos obligados por Ley. Podrá ejercer sus derechos de acceso, rectificación, supresión, oposición, limitación del tratamiento y portabilidad, en la medida en que sean aplicables, a través de comunicación escrita al Responsable del Tratamiento, con domicilio en Profesor Martín Lagos s/n, 28040, Madrid, a través del Servicio de Atención al Paciente, concretando su solicitud, junto con su DNI o documento equivalente. Asimismo, le informamos de la posibilidad de presentar una reclamación ante la Agencia Española de Protección de Datos.</i>
        </div>
      </div>
    </div>
  );
}

/* ── Modal normativa ─────────────────────────────────────────── */
function ModalNormativa({ onCerrar }) {
  return (
    <div className="ac-modal-overlay" onClick={onCerrar}>
      <div className="ac-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ac-modal-cabecera">
          <h3 className="ac-modal-titulo">Información sobre la normativa</h3>
          <button className="ac-modal-cerrar" onClick={onCerrar} aria-label="Cerrar">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        <div className="ac-modal-cuerpo">
          <p className="ac-modal-pregunta">INFORMACIÓN SOBRE LA NORMATIVA</p>
          <p>La Ley 41/2002 de 14 de noviembre de autonomía del paciente recoge que el paciente tiene derecho de acceso a la documentación que obre en su historia clínica, salvo determinadas excepciones que contempla la ley.</p>
          <p>Los datos personales y relativos a la salud de los pacientes son confidenciales y están sujetos a un régimen de protección regulado en la Ley Orgánica 3/2018 de Protección de Datos Personales y Garantía de los Derechos Digitales.</p>
          <p><strong>1. Acceso a la documentación clínica por el propio paciente:</strong></p>
          <p>Deberá adjuntar copia de su Documento Nacional de Identidad (DNI), pasaporte o Número de Identidad de Extranjero (NIE).</p>
          <p><strong>2. Acceso a la documentación clínica por representación:</strong></p>
          <p>La LEY 41/2002 establece que el derecho de acceso del paciente a la historia clínica puede ejercerse también por representación debidamente acreditada. Por tanto, deberá aportar:</p>
          <ul>
            <li>Autorización firmada.</li>
            <li>Copia del DNI, pasaporte o NIE del solicitante y del paciente.</li>
            <li>En caso de que el solicitante actúe como apoderado del paciente, adjuntará copia del DNI, pasaporte o NIE, y del poder notarial específico que le habilite para solicitar el acceso a los datos de salud en nombre del paciente titular de los mismos.</li>
          </ul>
          <p><strong>3. Acceso a la documentación clínica para pacientes menores de edad:</strong></p>
          <p>La LEY 41/2002 establece que el derecho de acceso del paciente a la historia clínica, puede ejercerse también por representación legal por los titulares de la patria potestad o tutores debidamente acreditados. Deberá aportar:</p>
          <ul>
            <li>Copia del DNI del titular de la patria potestad.</li>
            <li>Copia del Libro de Familia/certificado de nacimiento.</li>
            <li>En caso de separación o divorcio de los titulares de la patria potestad, aportarán copia de la sentencia judicial de aplicación al proceso de separación o divorcio.</li>
          </ul>
          <p><strong>4. Acceso a la documentación clínica para pacientes fallecidos:</strong></p>
          <p>Solo se facilitará el acceso a la Historia Clínica de los pacientes fallecidos a las personas vinculadas a él/ella por razones familiares o de hecho. Salvo prohibición expresa del fallecido (art. 18.4 ley 41/2002). Deberá aportar la siguiente documentación:</p>
          <ul>
            <li>Copia del DNI, pasaporte o NIE del solicitante.</li>
            <li>Copia del certificado literal de defunción.</li>
            <li>Documentación que acredite la relación familiar o de hecho con el fallecido.</li>
          </ul>
        </div>
      </div>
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

/* ── Selector calidad de solicitud ───────────────────────────── */
const CALIDAD_SOLICITUD_OPCIONES = [
  "Representante Legal",
  "Representante Voluntario",
  "Titular de la Historia Clínica",
];

function SelectorCalidadSolicitud({ value, onChange, error }) {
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
          {value || "Selecciona una opción…"}
        </span>
        <svg className={`ac-selector-chevron ${abierto ? "ac-selector-chevron--abierto" : ""}`} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>
      </div>
      {abierto && (
        <div className="ac-selector-desplegable">
          <ul className="ac-selector-lista">
            {CALIDAD_SOLICITUD_OPCIONES.map((op) => (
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

/* ── Selector recepción de documentación ─────────────────────── */
const RECEPCION_DOC_OPCIONES = [
  "Por correo postal",
  "De forma presencial en el Servicio de Atención al Paciente",
];

function SelectorRecepcionDoc({ value, onChange, error }) {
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
          {value || "Selecciona una opción…"}
        </span>
        <svg className={`ac-selector-chevron ${abierto ? "ac-selector-chevron--abierto" : ""}`} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>
      </div>
      {abierto && (
        <div className="ac-selector-desplegable">
          <ul className="ac-selector-lista">
            {RECEPCION_DOC_OPCIONES.map((op) => (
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

/* ── Estado inicial representante ────────────────────────────── */
const repInicial = {
  nombre: "", apellido1: "", apellido2: "", fechaNacimiento: "",
  parentesco: "",
  tipoDoc: "DNI", documento: "", tipoMovil: "español", movil: "",
  tipoTelefono: "español", telefono: "",
};

/* ── Documentos OBLIGATORIOS (siempre marcados, no desmarcables) ── */
const DOCS_OBLIGATORIOS = [
  "DNI/NIE/Pasaporte del Paciente",
];

/* ── Opciones de documentación (opcionales, seleccionables) ─── */
const DOCS_OPCIONES_OPCIONALES = [
  "Informe Médico",
  "Tarjeta Sanitaria",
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
function Soplar() {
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
  const [solicitud, setSolicitud] = useState({
    calidadSolicitud: "",
    descripcion: "",
    recepcionDoc: "",
  });

  /* Estado documentación */
  const [docsSeleccionados, setDocsSeleccionados] = useState([]);
  const [otroTexto, setOtroTexto] = useState("");
  const [otrosDocumentos, setOtrosDocumentos] = useState([]);
  const [archivos, setArchivos] = useState([]);
  const [confirmacionDoc, setConfirmacionDoc] = useState(false);
  const archivoInputRef = useRef(null);

  /* UI */
  const [modalAbierto, setModalAbierto] = useState(false);
  const [modalNormativa, setModalNormativa] = useState(false);
  const [modalConfirmEnviar, setModalConfirmEnviar] = useState(false);
  const [modalConfirmVolver, setModalConfirmVolver] = useState(false);
  const [errors, setErrors] = useState({});
  const [errorsRep, setErrorsRep] = useState({});
  const [errorsSolicitud, setErrorsSolicitud] = useState({});
  const [errorsDoc, setErrorsDoc] = useState({});
  const [enviado, setEnviado] = useState(false);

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
    if (DOCS_OBLIGATORIOS.includes(doc)) return;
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
    if (!solicitud.calidadSolicitud) e.calidadSolicitud = "Campo requerido";
    if (!solicitud.descripcion.trim()) e.descripcion = "Campo requerido";
    if (!solicitud.recepcionDoc) e.recepcionDoc = "Campo requerido";
    return e;
  }

  function validateDoc() {
    const e = {};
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

  const [errorEnvio, setErrorEnvio] = useState(null);
const [enviando, setEnviando] = useState(false);

async function handleConfirmarEnvio() {
  setModalConfirmEnviar(false);
  setEnviando(true);
  setErrorEnvio(null);
  try {
    const payload = {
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
      solicitud: {
        calidadSolicitud: solicitud.calidadSolicitud,
        descripcion: solicitud.descripcion,
        recepcionDoc: solicitud.recepcionDoc,
      },
      documentacion: {
        docsSeleccionados,
        otrosDocumentos,
      },
    };

    const respuesta = await fetch("http://localhost:3000/tramites/soplar", {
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
            <p className="ac-confirmacion-texto">Tu solicitud de segunda opinión ha sido registrada correctamente. Nos pondremos en contacto contigo a la mayor brevedad posible.</p>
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
      {modalNormativa && <ModalNormativa onCerrar={() => setModalNormativa(false)} />}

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
              <h2 className="ac-titulo">Solicitud de Informes Médicos, Documentación Clínica y Derechos (SOPLAR)</h2>
              <p className="ac-subtitulo">Rellena el formulario para solicitar Informes Médicos, Documentación Clínica y Derechos (SOPLAR)</p>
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
            <br />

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
            <br />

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
            <br />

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
            <br />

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

              {/* Desplegable: Solicitud en calidad de */}
              <Field label="Solicitud en calidad de" required error={errorsSolicitud.calidadSolicitud}>
                <SelectorCalidadSolicitud
                  value={solicitud.calidadSolicitud}
                  onChange={(val) => setSolicitud((s) => ({ ...s, calidadSolicitud: val }))}
                  error={errorsSolicitud.calidadSolicitud}
                />
              </Field>

              {/* Textarea: Descripción + botón normativa */}
              <Field label="Descripción de la solicitud (indicar fecha y servicio)" required error={errorsSolicitud.descripcion}>
                <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                  <textarea
                    className={`ac-input ac-textarea ${errorsSolicitud.descripcion ? "ac-input--error" : ""}`}
                    value={solicitud.descripcion}
                    onChange={(e) => setSolicitud((s) => ({ ...s, descripcion: e.target.value }))}
                    placeholder="Describa su solicitud indicando la fecha aproximada de atención y el servicio…"
                    rows={5}
                    style={{ flex: 1, resize: "vertical" }}
                  />
                  <button
                    type="button"
                    className="ac-btn-instrucciones"
                    style={{ whiteSpace: "nowrap", marginTop: "2px", flexShrink: 0 }}
                    onClick={() => setModalNormativa(true)}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                      <line x1="12" y1="17" x2="12.01" y2="17" strokeWidth="2.5" />
                    </svg>
                    Información sobre la normativa
                  </button>
                </div>
              </Field>

              {/* Desplegable: Recepción de documentación */}
              <Field label="Desea recibir su documentación…" required error={errorsSolicitud.recepcionDoc}>
                <SelectorRecepcionDoc
                  value={solicitud.recepcionDoc}
                  onChange={(val) => setSolicitud((s) => ({ ...s, recepcionDoc: val }))}
                  error={errorsSolicitud.recepcionDoc}
                />
              </Field>
            </div>
            <br />

            {/* ══ Sección 6: Documentación ══ */}
            <div className="ac-seccion">
              <h3 className="ac-seccion-titulo"><span className="ac-seccion-num">6</span>Documentación de la solicitud</h3>

              <p className="ac-rep-aviso">
                Deberás adjuntar la documentación marcada en la lista. Los documentos resaltados son <strong>obligatorios</strong>.
              </p>

              {/* ── Documentación que aporta ── */}
              <div className={`ac-field ${errorsDoc.docs ? "ac-field--error" : ""}`}>
                <label className="ac-label">
                  Documentación que aporta <span className="ac-required">*</span>
                </label>

                <div className="ac-doc-opciones">
                  {/* Chips OBLIGATORIOS */}
                  {DOCS_OBLIGATORIOS.map((doc) => (
                    <button
                      key={doc}
                      type="button"
                      className="ac-doc-chip ac-doc-chip--activo ac-doc-chip--obligatorio"
                      title="Documento obligatorio"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="ac-doc-chip-check">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      {doc}
                      <span className="ac-doc-chip-oblig-badge">Obligatorio</span>
                    </button>
                  ))}

                  {/* Chips OPCIONALES */}
                  {DOCS_OPCIONES_OPCIONALES.map((doc) => (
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
            <br />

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

export default Soplar;
