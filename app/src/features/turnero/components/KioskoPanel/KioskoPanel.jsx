import { useState, useEffect } from "react";
import HeaderKiosko from "../HeaderKiosko/HeaderKiosko";
import TarjetaServicio from "../TarjetaServicio/TarjetaServicio";
import TecladoNumerico from "../TecladoNumerico/TecladoNumerico";
import tecladoAlfabetico from "../TecladoAlfabetico/TecladoAlfabetico"
import PanelTriage from "../PanelTriaje/PanelTriage";
import { serviciosMock } from "../../data/kioskoMockData";
import { callsApi, turnsApi } from "../../../../shared/api/apiService";
import "../../styles/KioskoPage.css";

function KioskoPanel({ area: areaProp }) {
  const [cedulaIngresada, setCedulaIngresada] = useState("");
  const [idServicioSeleccionado, setIdServicioSeleccionado] = useState(null);
  const [modalConfig, setModalConfig] = useState(null);
  const [mostrarTecladoAlfabetico, setMostrarTecladoAlfabetico] = useState(false);
  const [cargando, setCargando] = useState(false);

  const AREA = areaProp || 'triaje';

  const calcularDigitoVerificador = (cedula9) => {
    const coeficientes = [2,1,2,1,2,1,2,1,2];
    let suma = 0;

    for (let i = 0; i < 9; i++) {
      let valor = parseInt(cedula9[i]) * coeficientes[i];
      if (valor > 9) valor -= 9;
      suma += valor;
    }

    const decena = Math.ceil(suma / 10) * 10;
    let digito = decena - suma;
    if (digito === 10) digito = 0;

    return digito;
  };

  const esIdentificacionValida = (texto) => {
    if (/^(\d)\1{9}$/.test(texto)) return false;
    if (/(\d)\1{4,}/.test(texto)) return false;
    
    const contieneLetrasOGuion = /[^\d]/.test(texto);
    
    if (contieneLetrasOGuion) {
      return texto.length >= 6;
    } else {
      if (texto.length !== 10) return false;

      const provincia = parseInt(texto.slice(0, 2));
      if (provincia < 1 || provincia > 24) return false;

      const tercerDigito = parseInt(texto[2]);
      if (tercerDigito < 0 || tercerDigito >= 6) return false;

      const base = texto.slice(0, 9);
      const digito = calcularDigitoVerificador(base);

      return digito === parseInt(texto[9]);
    }
  };
  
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
          mensaje: esIdentificacionValida(texto)
            ? "Identificación numérica válida."
            : "Cédula inválida.",
          mensajeClase: esIdentificacionValida(texto)
            ? "msg-success"
            : "msg-error"
        };
      }
    }
  };

  const mostrarModalAdmision = () => {
    setCedulaIngresada("");
    setIdServicioSeleccionado(null);
    setModalConfig({
      tipo: "mensaje",
      titulo: "ATENCIÓN",
      contenido: "En caso de no contar con una cédula de identidad acercarse a Admisión."
    });
  };

  const mostrarModalInvalido = (mensaje) => {
    setCedulaIngresada("");
    setIdServicioSeleccionado(null);
    setModalConfig({
      tipo: "mensaje",
      titulo: "INGRESO INVÁLIDO",
      contenido: mensaje || "El patrón de dígitos no es válido. Intente de nuevo."
    });
  };

  const tienePatronInvalido = (texto) => {
    if (texto.length < 4) return false;
    if (/^(\d)\1+$/.test(texto)) return true;
    return false;
  };

  const manejarIngresoNumero = (caracter) => {
    let nuevo = cedulaIngresada + caracter;

    if (/^\d+$/.test(nuevo) && nuevo.length === 9) {
      const digito = calcularDigitoVerificador(nuevo);
      nuevo += digito;
    }

    if (tienePatronInvalido(nuevo)) {
      mostrarModalInvalido("No se permiten dígitos repetidos (0000, 1111, etc.). Intente de nuevo.");
      return;
    }

    if (nuevo.length <= 10) {
      setCedulaIngresada(nuevo);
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

  const generarTurnoAutomatico = async (idServicio) => {
    if (!esIdentificacionValida(cedulaIngresada)) return;

    setIdServicioSeleccionado(idServicio);

    const servicioSeleccionado = serviciosMock.find(
      (servicio) => servicio.id === idServicio
    );

    if (!servicioSeleccionado || !cedulaIngresada) return;

    setCargando(true);

    try {
      const areaCodigo = idServicio === "triaje-general" ? "TRIAGE" : "TRIAGE";
      const prioridad = idServicio === "triaje-prioritario" ? "amarillo" : "normal";
      const idCategoriaTurno = idServicio === "triaje-prioritario" ? 24 : 12;

      const response = await turnsApi.createEmergency({
        cedula: cedulaIngresada, // Campo obligatorio
        id_categoria_turno: idCategoriaTurno, // Campo para ET (12)
        id_grupo: 5, // Se añade el ID de grupo referenciado en la documentación
        paciente_nombre: "Paciente Triage", // Te sugiero no enviarlo vacío si la BD lo requiere
        area_codigo: areaCodigo,
        prioridad: prioridad
      });

      const turnoData = response.data || response;
      setModalConfig({
        tipo: "turno",
        titulo: "TURNO",
        contenido: turnoData.turno_codigo || turnoData.codigo || "ET-000",
      });
    } catch (error) {
      console.error("Error al generar turno:", error);
      
      if (error.status === 409) {
        setModalConfig({
          tipo: "mensaje",
          titulo: "TURNO PENDIENTE",
          contenido: error.message || "Ya tiene un turno pendiente. Espere su llamado."
        });
      } else {
        setModalConfig({
          tipo: "mensaje",
          titulo: "ERROR",
          contenido: "No se pudo generar el turno. Intente nuevamente."
        });
      }
    } finally {
      setCargando(false);
    }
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
              estaHabilitada={identificacionValida && !cargando}
              funcionAlHacerClic={generarTurnoAutomatico}
            />
          ))}
        </div>

        <div className="columna-centro">
          <div className="caja-cedula">
            <div className="cabecera-cedula">
              <span className="etiqueta-cedula">Ingrese su cédula</span>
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
            deshabilitado={cargando}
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
              {modalConfig.tipo === "turno" ? "Imprimir" : "Aceptar"}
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
