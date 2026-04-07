import { useState, useEffect, useCallback} from 'react'
import { Header } from '../../../../shared/components/Header/Header'
import { MediaPanel } from '../../../../shared/components/MediaPanel/MediaPanel'
import TurnoFila from '../FilaTurnos/TurnoFila'
import { callsApi, turnsApi } from '../../../../shared/api/apiService'
import { broadcastService, BROADCAST_EVENTS } from '../../../../shared/utils/broadcastService'
import config from '../../../../config/config.json'

import '../PanelEnfermeria/PanelEnfermeria.css'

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

function PanelMedico() {
  const [turnos, setTurnos] = useState([])
  const [llamadasCount, setLlamadasCount] = useState({})
  const [llamandoId, setLlamandoId] = useState(null)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState(null)

  const AREA_TRIAGE = 'TRIAGE'
  const MAX_LLAMADAS = 3

  const fetchTurnos = useCallback(async () => {
    try {
      const response = await turnsApi.board(AREA_TRIAGE)
      const turnosData = response?.data || response || []
      
      const turnosTriados = turnosData.filter(turno => {
        const triaje = turno.payload?.triaje || turno.triaje;
        const estado = turno.estado || 'en_espera';
        return triaje && triaje !== null && estado === 'llamado' && estado !== 'atendido' && estado !== 'cancelado';
      });
      
      const turnosUnicos = eliminarDuplicados(turnosTriados);
      setTurnos(turnosUnicos)
      setError(null)
    } catch (err) {
      setError("Error al cargar turnos")
      setTurnos([])
    }
  }, [AREA_TRIAGE])

  useEffect(() => {
    fetchTurnos()
    const intervalo = setInterval(fetchTurnos, 2000)
    return () => clearInterval(intervalo)
  }, [fetchTurnos])

  const llamarTurno = async (turno) => {
    setLlamandoId(turno.id)
    setCargando(true)

    const codigo = turno.turno_codigo || turno.codigo || '---';
    const turnoId = turno.id || turno.id_turno;
    
    const count = llamadasCount[turnoId] || 0;
    const nuevoCount = count + 1;
    setLlamadasCount(prev => ({ ...prev, [turnoId]: nuevoCount }));

    broadcastService.send(BROADCAST_EVENTS.LLAMAR_MEDICO, { codigo, turno });

    try {
      await turnsApi.callPublicTurno(turno, {
        doctor_nombre: "Dr. Lopez",
        modulo_nombre: "CONSULTORIO 1",
        area_codigo: AREA_TRIAGE,
      })

      if (nuevoCount >= MAX_LLAMADAS && turnoId) {
        try {
          await turnsApi.updateStatus(turnoId, 'ausente')
        } catch (e) {
          console.error("Error al cambiar estado a ausente:", e)
        }
      }
      
      setTimeout(() => setLlamandoId(null), 2000)
      fetchTurnos()
    } catch (err) {
      setError("Error al llamar turno")
      setLlamandoId(null)
    } finally {
      setCargando(false)
    }
  }

  const atenderTurno = async (turno) => {
    const turnoId = turno.id || turno.id_turno;
    
    try {
      await callsApi.create({
        turno_codigo: turno.turno_codigo || turno.codigo,
        paciente_nombre: turno.paciente_nombre || "",
        doctor_nombre: "Dr. Lopez",
        modulo_nombre: "CONSULTORIO 1",
        area_codigo: AREA_TRIAGE,
        prioridad: "atendido"
      })

      if (turnoId) {
        await turnsApi.updateStatus(turnoId, 'atendido')
      }
      
      fetchTurnos()
    } catch (err) {
      setError("Error al atender turno")
    }
  }

  const cambiarEstadoTurno = async (turno, nuevoEstado) => {
    const turnoId = turno.id || turno.id_turno;
    
    if (!turnoId) return;

    try {
      await turnsApi.updateStatus(turnoId, nuevoEstado)
      fetchTurnos()
    } catch (err) {
      setError("Error al cambiar estado")
    }
  }

  return (
    <div className="panel-pro">
      <div className="header-pro-container">
        <Header title="Médico - Pacientes Triados" />
      </div>

      <div className="contenido">
        <div className="panel-izq">
          <div className="titulo">Pacientes Listos para Atención</div>
          <div className="lista">
            {error && <p className="sin-turnos">{error}</p>}
            {turnos.length === 0 && !error && <p className="sin-turnos">No hay pacientes triados</p>}

            {turnos.map(turno => (
              <TurnoFila
                key={turno.id_llamado || turno.id}
                turno={turno}
                vista="medico"
                onLlamar={llamarTurno}
                onOk={atenderTurno}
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

export default PanelMedico
