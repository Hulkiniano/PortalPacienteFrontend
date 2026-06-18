import { createContext, useContext, useState } from "react";

const PacienteContext = createContext(null);

export function PacienteProvider({ children }) {
  const [paciente, setPaciente] = useState({
    dni: "",
    nombre: "",
    apellidos: "",
  });

  return (
    <PacienteContext.Provider value={{ paciente, setPaciente }}>
      {children}
    </PacienteContext.Provider>
  );
}

export function usePaciente() {
  return useContext(PacienteContext);
}