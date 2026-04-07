import { useEffect, useState, useRef, useCallback } from 'react'
import { Header } from '../../../../shared/components/Header/Header'
import TurnoList from '../lista/TurnoList'
import TurnoCard from '../cards/TurnoCard'
import { MediaPanel } from '../../../../shared/components/MediaPanel/MediaPanel'
import './SalaEspera.css'
import { turnsApi } from '../../../../shared/api/apiService'
import { broadcastService, BROADCAST_EVENTS } from '../../../../shared/utils/broadcastService'
import { speakMessage } from '../../../../shared/utils/audioQueue'
import config from '../../../../config/config.json'

const normalizeArea = (area) => {
  if (!area) return 'TRIAGE';
  return area.toUpperCase();
};

const getTurnoKey = (turno) => {
  return turno.id_turno || turno.id || turno.turno_codigo || turno.codigo || turno.numero;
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

function TurnosMedico() {
  const [turnos, setTurnos] = useState([])
  const [turnoActual, setTurnoActual] = useState(null)
  const [turnosFijos, setTurnosFijos] = useState([])
  const [ultimoLlamado, setUltimoLlamado] = useState(null)
  const modalTimeoutRef = useRef(null)

  const AREA = 'TRIAGE'

  const fetchTurnos = useCallback(async () => {
    try {
      const response = await turnsApi.board(AREA)
      const turnosData = response?.data || response || []
      
      const turnosFiltrados = turnosData.filter(turno => {
        const estado = turno.estado || 'en_espera'
        return estado !== 'atendido' && estado !== 'cancelado'
      })
      
      const turnosUnicos = eliminarDuplicados(Array.isArray(turnosFiltrados) ? turnosFiltrados : [])
      setTurnos(turnosUnicos)
    } catch (err) {
      console.error("Error al obtener turnos:", err)
      setTurnos([])
    }
  }, [AREA])

  useEffect(() => {
    fetchTurnos()
    const intervalo = setInterval(fetchTurnos, 2000)
    return () => clearInterval(intervalo)
  }, [fetchTurnos])

  useEffect(() => {
    const unsub = broadcastService.subscribe(BROADCAST_EVENTS.LLAMAR_MEDICO, (data) => {
      const prioridad = data.turno?.prioridad || '';
      const mensajePrioridad = prioridad === 'amarillo' || prioridad === 'urgente' ? 'prioritario' : '';
      speakMessage(`Turno ${data.codigo}, ${mensajePrioridad}, pase a consultorio`);
      setTurnoActual(data.turno);
      setTurnosFijos(prev => {
        const nuevos = [data.turno, ...prev]
        const sinDuplicados = nuevos.filter(
          (t, index, self) => {
            const tCodigo = t?.turno_codigo || t?.codigo || t?.numero
            return index === self.findIndex(x => (x?.turno_codigo || x?.codigo || x?.numero) === tCodigo)
          }
        )
        return sinDuplicados.slice(0, 2)
      })
      setUltimoLlamado(data.codigo)
      
      if (modalTimeoutRef.current) {
        clearTimeout(modalTimeoutRef.current)
      }
      modalTimeoutRef.current = setTimeout(() => {
        setTurnoActual(null)
      }, 10000)
    })

    return () => unsub()
  }, [])

  useEffect(() => {
    if (turnos.length > 0) {
      const ultimo = turnos[0]
      const codigo = ultimo.turno_codigo || ultimo.codigo || ultimo.numero
      
      if (codigo && codigo !== ultimoLlamado) {
        setTurnoActual(ultimo)
        setTurnosFijos(prev => {
          const nuevos = [ultimo, ...prev]
          const sinDuplicados = nuevos.filter(
            (t, index, self) => {
              const tCodigo = t?.turno_codigo || t?.codigo || t?.numero
              return index === self.findIndex(x => (x?.turno_codigo || x?.codigo || x?.numero) === tCodigo)
            }
          )
          return sinDuplicados.slice(0, 2)
        })
        setUltimoLlamado(codigo)

        const prioridad = ultimo?.prioridad || '';
        const mensajePrioridad = prioridad === 'amarillo' || prioridad === 'urgente' ? 'prioritario' : '';
        speakMessage(`Turno ${codigo}, ${mensajePrioridad}, pase a consultorio`)

        if (modalTimeoutRef.current) {
          clearTimeout(modalTimeoutRef.current)
        }

        modalTimeoutRef.current = setTimeout(() => {
          setTurnoActual(null)
        }, 10000)
      }
    }
  }, [turnos, ultimoLlamado])

  const esMedico = turnoActual?.modulo_nombre && String(turnoActual.modulo_nombre).toUpperCase().includes('CONSULTORIO')

  return (
    <div className="turnos-container">
      <div className="sala-header-wrapper">
        <Header title={`Consultorios - ${AREA}`} />
      </div>

      <div className="content">
        <div className="left-panel">
          {turnoActual ? (
            <TurnoCard turno={turnoActual} esMedico={esMedico} />
          ) : (
            <div className="media-wrapper">
              <MediaPanel videoUrl={`${config.media.baseUrl}/streaming/media/videos/video4.mp4`} />
            </div>
          )}

          <div className="turnos-fijos-container">
            {turnosFijos.length > 0 ? (
              <>
                <div className="turno-fijo-barra">
                  {turnosFijos[0]?.turno_codigo || turnosFijos[0]?.codigo || turnosFijos[0]?.numero}
                </div>

                {turnosFijos.length > 1 && (
                  <div className="turno-fijo-barra">
                    {turnosFijos[1]?.turno_codigo || turnosFijos[1]?.codigo || turnosFijos[1]?.numero}
                  </div>
                )}
              </>
            ) : (
              <div className="turno-fijo-barra">---</div>
            )}
          </div>
        </div>

        <div className="right-panel">
          <TurnoList turnos={turnos} />
        </div>
      </div>
    </div>
  )
}

export default TurnosMedico
