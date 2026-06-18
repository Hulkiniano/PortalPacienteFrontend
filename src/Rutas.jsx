import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./Login";
import Home from "./Home";
import Chat from "./chat/Chat";
import Ayuda from "./Ayuda";
import Configuracion from "./Configuracion";
import Cuenta from "./Cuenta";
import Citas from "./Citas";
import Tramites from "./Tramites";
import Admision from "./tramites/Admision";
import AnalisisClinicos from "./tramites/AnalisisClinicos";
import AdelantoCita from "./tramites/shiap/AdelantoCita";
import SegundaOpinion from "./tramites/shiap/SegundaOpinion";
import CesionMuestras from "./tramites/shiap/CesionMuestras";
import Soplar from "./tramites/shiap/Soplar";

function Rutas() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/home" element={<Home />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/ayuda" element={<Ayuda />} />
        <Route path="/configuracion" element={<Configuracion />} />
        <Route path="/cuenta" element={<Cuenta />} />
        <Route path="/citas" element={<Citas />} />
        <Route path="/tramites" element={<Tramites />} />
        <Route path="/tramites/admision" element={<Admision />} />
        <Route path="/tramites/analisis-clinicos" element={<AnalisisClinicos />} />
        <Route path="/tramites/shiap/adelanto-cita" element={<AdelantoCita />} />
        <Route path="/tramites/shiap/segunda-opinion" element={<SegundaOpinion />} />
        <Route path="/tramites/shiap/cesion-muestras" element={<CesionMuestras />} />
        <Route path="/tramites/shiap/soplar" element={<Soplar />} />
      </Routes>
    </BrowserRouter>
  );
}

export default Rutas;