import { useState } from "react";
import HeaderKiosko from "../HeaderKiosko/HeaderKiosko";
import TarjetaServicio from "../TarjetaServicio/TarjetaServicio";
import TecladoNumerico from "../TecladoNumerico/TecladoNumerico";
import tecladoAlfabetico from "../TecladoAlfabetico/TecladoAlfabetico"
import PanelTriage from "../PanelTriaje/PanelTriage";
import { serviciosMock } from "../../data/kioskoMockData";
import { generarTurno } from "../../../../shared/utils/turnosStorage";
import "../../styles/KioskoPage.css";

function KioskoPanel() {
  const [cedulaIngresada, setCedulaIngresada] = useState("");
  const [idServicioSeleccionado, setIdServicioSeleccionado] = useState(null);
  const [modalConfig, setModalConfig] = useState(null);
  const [mostrarTecladoAlfabetico, setMostrarTecladoAlfabetico] = useState(false);

  const esIdentificacionValida = (texto) => {
    if (texto.length === 0) return false;
    
    const contieneLetrasOGuion = /[^\d]/.test(texto);
    
    if (contieneLetrasOGuion) {
      return texto.length >= 6;
    } else {
      return texto.length >= 10;
    }
  };
 

  /* Validación estricta: Solo 10 dígitos
  const esIdentificacionValida = (texto) => {
    return texto.length === 10;
  };
  */
  
    const obtenerEstadoIdentificacion = (texto) => {
    if (texto.length === 0) {
      return {
        chipText: "Sin ingresar",
        chipClase: "chip-neutral",
        mensaje: "Numérica: mínimo 10 dígitos. Alfanumérica: mínimo 6 caracteres. Máximo 17.",
        mensajeClase: "msg-neutral"
      };
    }

    const esAlfanumerico = /[^\d]/.test(texto);

    if (esAlfanumerico) {
      if (texto.length < 6) {
        return {
          chipText: "Alfanumérica",
          chipClase: "chip-info",
          mensaje: "La identificación alfanumérica debe tener entre 6 y 17 caracteres.",
          mensajeClase: "msg-error"
        };
      } else {
        return {
          chipText: "Pasaporte / alfanumérica",
          chipClase: "chip-success",
          mensaje: "Identificación alfanumérica válida.",
          mensajeClase: "msg-success"
        };
      }
    } else {
      if (texto.length < 10) {
        return {
          chipText: "Numérica",
          chipClase: "chip-info",
          mensaje: "La identificación numérica debe tener entre 10 y 17 dígitos.",
          mensajeClase: "msg-error"
        };
      } else {
        return {
          chipText: "Cédula",
          chipClase: "chip-success",
          mensaje: "Identificación numérica válida.",
          mensajeClase: "msg-success"
        };
      }
    }
  };
  

  /* Mensajes y estados adaptados solo para Cédula (10 dígitos)
  const obtenerEstadoIdentificacion = (texto) => {
    if (texto.length === 0) {
      return {
        chipText: "Sin ingresar",
        chipClase: "chip-neutral",
        mensaje: "Ingrese los 10 dígitos de su cédula de identidad.",
        mensajeClase: "msg-neutral"
      };
    }

    if (texto.length < 10) {
      return {
        chipText: "Incompleta",
        chipClase: "chip-info",
        mensaje: "La cédula debe tener exactamente 10 dígitos.",
        mensajeClase: "msg-error"
      };
    } else {
      return {
        chipText: "Cédula",
        chipClase: "chip-success",
        mensaje: "Identificación válida.",
        mensajeClase: "msg-success"
      };
    }
  };

  // Función para mostrar el modal de Admisión
  const mostrarModalAdmision = () => {
    setCedulaIngresada("");
    setIdServicioSeleccionado(null);
    setModalConfig({
      tipo: "mensaje",
      titulo: "ATENCIÓN",
      contenido: "En caso de no contar con una cédula de identidad acercarse a Admisión."
    });
  };

  /* 
    const manejarIngresoNumero = (caracter) => {
    if (cedulaIngresada.length < 17) {
      setCedulaIngresada(cedulaIngresada + caracter);
    }
  };
  */

  const manejarIngresoNumero = (caracter) => {
    if (cedulaIngresada.length < 10) {
      setCedulaIngresada(cedulaIngresada + caracter);
    } else {
      mostrarModalAdmision();
    }
  };

  const manejarBorrado = () => {
    if (cedulaIngresada.length > 0) {
      const nuevaCedula = cedulaIngresada.slice(0, -1);
      setCedulaIngresada(nuevaCedula);

      if (!esIdentificacionValida(nuevaCedula)) {
        setIdServicioSeleccionado(null);
      }
    }
  };

  const generarTurnoAutomatico = (idServicio) => {
    setIdServicioSeleccionado(idServicio);

    const servicioSeleccionado = serviciosMock.find(
      (servicio) => servicio.id === idServicio
    );

    if (!servicioSeleccionado || !cedulaIngresada) return;

    const nuevoTurno = generarTurno({
      servicio: servicioSeleccionado,
      identificacion: cedulaIngresada,
    });

    setModalConfig({
      tipo: "turno",
      titulo: "TURNO",
      contenido: nuevoTurno.codigo,
    });
  };

  const cerrarModal = () => {
    if (modalConfig && modalConfig.tipo === "turno") {
      setCedulaIngresada("");
      setIdServicioSeleccionado(null);
    }
    setModalConfig(null);
  };

  const estadoActual = obtenerEstadoIdentificacion(cedulaIngresada);
  const identificacionValida = esIdentificacionValida(cedulaIngresada);

  return (
    <div className="pantalla-kiosko">
      <HeaderKiosko />

      <div className="cuerpo-kiosko">
        <div className="columna-servicios">
          {serviciosMock.map(servicio => (
            <TarjetaServicio
              key={servicio.id}
              datos={servicio}
              estaSeleccionada={idServicioSeleccionado === servicio.id}
              estaHabilitada={identificacionValida}
              funcionAlHacerClic={generarTurnoAutomatico}
            />
          ))}
        </div>

        <div className="columna-centro">
          <div className="caja-cedula">
            <div className="cabecera-cedula">
              <span className="etiqueta-cedula">Ingrese su identificación</span>
              <span className={`chip-estado ${estadoActual.chipClase}`}>
                {estadoActual.chipText}
              </span>
            </div>
            <input
              type="text"
              className="input-cedula"
              value={cedulaIngresada}
              readOnly
              placeholder="Cédula de identidad (10 dígitos)"
            />
            <span className={`texto-ayuda-identificacion ${estadoActual.mensajeClase}`}>
              {estadoActual.mensaje}
            </span>
          </div>
          <TecladoNumerico
            alPresionarNumero={manejarIngresoNumero}
            alBorrar={manejarBorrado}
            alPresionarABC={() => setMostrarTecladoAlfabetico(true)}
            /*alPresionarABC={mostrarModalAdmision} /* Redirige el botón ABC al modal de Admisión */
          />
        </div>

        <div className="columna-info">
          <PanelTriage />
        </div>
      </div>

      {modalConfig && (
        <div className="modal-overlay">
          <div className="modal-contenido">
            <h2 className="modal-titulo">{modalConfig.titulo}</h2>
            <div className={modalConfig.tipo === "turno" ? "modal-codigo" : "modal-mensaje"}>
              {modalConfig.contenido}
            </div>
            <button className="modal-boton" onClick={cerrarModal}>
              CERRAR
            </button>
          </div>
        </div>
      )}

      {mostrarTecladoAlfabetico && (
        <tecladoAlfabetico 
          valorActual={cedulaIngresada}
          alPresionarLetra={manejarIngresoNumero}
          alBorrar={manejarBorrado}
          alCerrar={() => setMostrarTecladoAlfabetico(false)}
        />
      )}
    </div>
  );
}

export default KioskoPanel;