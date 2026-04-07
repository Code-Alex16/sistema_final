import { useState, useEffect, useCallback } from 'react'
import { Header } from '../../../../shared/components/Header/Header'
import { MediaPanel } from '../../../../shared/components/MediaPanel/MediaPanel'
import TurnoFila from '../FilaTurnos/TurnoFila'
import { callsApi, turnsApi } from '../../../../shared/api/apiService'
import { broadcastService, BROADCAST_EVENTS } from '../../../../shared/utils/broadcastService'
import config from '../../../../config/config.json'

import './PanelEnfermeria.css'

const getTurnoKey = (turno) => {
  return turno.turno_codigo || turno.codigo || turno.id;
};

const eliminarDuplicados = (turnos) => {
  const seen = new Set();
  return turnos.filter(turno => {
    const key = getTurnoKey(turno);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

function PanelEnfermera({ tipo }) {
  const [vista, setVista] = useState(tipo || 'enfermera')
  const [turnos, setTurnos] = useState([])
  const [llamandoId, setLlamandoId] = useState(null)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState(null)

  const AREA_TRIAGE = 'TRIAGE'

  const fetchTurnosBoard = useCallback(async () => {
    try {
      const responseBoard = await turnsApi.board(AREA_TRIAGE)
      const turnosBoard = responseBoard?.data || responseBoard || []
      
      const turnosFiltrados = turnosBoard.filter(turno => {
        const estado = turno.estado || 'en_espera'
        return estado !== 'atendido' && estado !== 'cancelado'
      })
      
      const turnosUnicos = eliminarDuplicados(Array.isArray(turnosFiltrados) ? turnosFiltrados : [])
      setTurnos(turnosUnicos)
      setError(null)
    } catch (err) {
      setError("Error al cargar turnos")
      setTurnos([])
    }
  }, [])

  useEffect(() => {
    fetchTurnosBoard()
    const intervalo = setInterval(fetchTurnosBoard, 2000)
    return () => clearInterval(intervalo)
  }, [fetchTurnosBoard])

  const llamarTurno = async (turno) => {
    setLlamandoId(turno.id)
    setCargando(true)

    const codigo = turno.turno_codigo || turno.codigo || '---';

    const eventType = vista === 'medico' ? BROADCAST_EVENTS.LLAMAR_MEDICO : BROADCAST_EVENTS.LLAMAR_TRIAGE;
    broadcastService.send(eventType, { codigo, turno });

    try {
      await turnsApi.callPublicTurno(turno, {
        doctor_nombre: vista === 'medico' ? "Dr. Lopez" : "",
        modulo_nombre: vista === 'medico' ? "CONSULTORIO 1" : "TRIAJE",
        area_codigo: AREA_TRIAGE,
      })
      
      setTimeout(() => setLlamandoId(null), 2000)
      fetchTurnosBoard()
    } catch (err) {
      setError("Error al llamar turno")
      setLlamandoId(null)
    } finally {
      setCargando(false)
    }
  }

  const pasarAEnfermeria = async (turno) => {
    const turnoId = turno.id || turno.id_turno;
    
    try {
      await callsApi.create({
        turno_codigo: turno.turno_codigo || turno.codigo,
        paciente_nombre: turno.paciente_nombre || "",
        doctor_nombre: "",
        modulo_nombre: "TRIAJE",
        area_codigo: AREA_TRIAGE,
        prioridad: "normal"
      })

      if (turnoId) {
        await turnsApi.updateStatus(turnoId, 'llamado')
      }
      
      fetchTurnosBoard()
    } catch (err) {
      setError("Error al pasar a enfermería")
    }
  }

  const cambiarEstadoTurno = async (turno, nuevoEstado) => {
    const turnoId = turno.id || turno.id_turno;
    
    if (!turnoId) return;

    try {
      await turnsApi.updateStatus(turnoId, nuevoEstado)
      fetchTurnosBoard()
    } catch (err) {
      setError("Error al cambiar estado")
    }
  }

  const turnosFiltrados = turnos

  return (
    <div className="panel-pro">
      <div className="header-pro-container">
        <Header />
      </div>

      <div className="selector">
        <button className={vista === "enfermera" ? "activo" : ""} onClick={() => setVista("enfermera")}>Vista Enfermera</button>
        <button className={vista === "medico" ? "activo" : ""} onClick={() => setVista("medico")}>Vista Médico</button>
      </div>

      <div className="contenido">
        <div className="panel-izq">
          <div className="titulo">Pacientes en Espera</div>
          <div className="lista">
            {error && <p className="sin-turnos">{error}</p>}
            {turnosFiltrados.length === 0 && !error && <p className="sin-turnos">No hay turnos</p>}

            {turnosFiltrados.map(turno => (
              <TurnoFila
                key={turno.id_llamado || turno.id}
                turno={turno}
                vista={vista}
                onLlamar={llamarTurno}
                onOk={pasarAEnfermeria}
                onCambiarEstado={cambiarEstadoTurno}
                llamandoId={llamandoId}
              />
            ))}
          </div>
        </div>

        <div className="panel-der">
          <MediaPanel videoUrl={`${config.media.embedBase}?codigo=TRIAGE-01&overlay=0&muted=0&fit=contain`}/>
        </div>
      </div>
    </div>
  )
}

export default PanelEnfermera
