import { useEffect, useState, useRef, useCallback } from 'react';
import { Header } from '../../../../shared/components/Header/Header';
import TurnoList from '../lista/TurnoList';
import TurnoCard from '../cards/TurnoCard';
import { MediaPanel } from '../../../../shared/components/MediaPanel/MediaPanel';
import './SalaEspera.css';
import { turnsApi } from '../../../../shared/api/apiService';
import { buildApiUrl } from '../../../../shared/api/httpClient';
import { speakMessage } from '../../../../shared/utils/audioQueue';
import {
  extractBoardFromResponse,
  filterBoardTurnos,
  getTurnoCodigo,
  mergeTurnoWithBoard,
  normalizeArea,
} from '../../../../shared/utils/turnosRealtime';
import config from '../../../../config/config.json';

function TurnosGeneral({ area: areaProp }) {
  const [listaTurnos, setListaTurnos] = useState([]);
  const [turnoActual, setTurnoActual] = useState(null);
  const [turnosFijos, setTurnosFijos] = useState([]);
  const modalTimeoutRef = useRef(null);
  const ultimoLlamadoRef = useRef(null);
  const inicializadoRef = useRef(false);

  const AREA = normalizeArea(areaProp);

  const programarCierreModal = useCallback(() => {
    if (modalTimeoutRef.current) {
      clearTimeout(modalTimeoutRef.current);
    }

    modalTimeoutRef.current = setTimeout(() => {
      setTurnoActual(null);
    }, 10000);
  }, []);

  const registrarTurnoFijo = useCallback((turno) => {
    setTurnosFijos((prev) => {
      const nuevos = [turno, ...prev];
      const vistos = new Set();

      return nuevos.filter((item) => {
        const codigo = getTurnoCodigo(item);
        if (vistos.has(codigo)) return false;
        vistos.add(codigo);
        return true;
      }).slice(0, 2);
    });
  }, []);

  const anunciarTurno = useCallback((turno) => {
    const codigo = getTurnoCodigo(turno);

    if (!codigo || codigo === '---' || ultimoLlamadoRef.current === codigo) {
      return;
    }

    const prioridad = turno?.prioridad || '';
    const mensajePrioridad = prioridad === 'amarillo' || prioridad === 'urgente' ? 'prioritario' : '';
    const esMedicoTurno = String(turno?.modulo_nombre || '').toUpperCase().includes('CONSULTORIO');
    const partes = [`Turno ${codigo}`];

    if (mensajePrioridad) {
      partes.push(mensajePrioridad);
    }

    if (esMedicoTurno) {
      partes.push('pase a consultorio');
    }

    speakMessage(partes.join(', '));
    setTurnoActual(turno);
    registrarTurnoFijo(turno);
    ultimoLlamadoRef.current = codigo;
    programarCierreModal();
  }, [programarCierreModal, registrarTurnoFijo]);

  const aplicarBoard = useCallback((board) => {
    const turnosFiltrados = filterBoardTurnos(board);
    setListaTurnos(turnosFiltrados);
    return turnosFiltrados;
  }, []);

  const fetchTurnos = useCallback(async (permitirAnuncio = true) => {
    try {
      const response = await turnsApi.board(AREA);
      const board = extractBoardFromResponse(response);
      const turnosFiltrados = aplicarBoard(board);

      if (inicializadoRef.current && permitirAnuncio && turnosFiltrados.length > 0) {
        const primero = turnosFiltrados[0];
        if ((primero?.estado || '') === 'llamado') {
          anunciarTurno(primero);
        }
      }

      inicializadoRef.current = true;
    } catch (err) {
      console.error("Error al obtener turnos:", err);
    }
  }, [AREA, anunciarTurno, aplicarBoard]);

  useEffect(() => {
    inicializadoRef.current = false;
    ultimoLlamadoRef.current = null;
    setTurnoActual(null);
    setTurnosFijos([]);

    fetchTurnos(false);

    const intervalo = setInterval(() => {
      fetchTurnos(true);
    }, 5000);

    return () => clearInterval(intervalo);
  }, [AREA, fetchTurnos]);

  useEffect(() => {
    const streamUrl = buildApiUrl(`/turns/area/${AREA}/stream?from_now=1`);
    const eventSource = new EventSource(streamUrl);

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        const board = Array.isArray(data?.board) ? data.board : [];
        const turnosFiltrados = aplicarBoard(board);

        if (data?.accion === 'patient_call' || data?.accion === 'patient_call_status') {
          const turnoEvento = mergeTurnoWithBoard(data?.payload || {}, turnosFiltrados);
          anunciarTurno(turnoEvento);
        }
      } catch (error) {
        console.error('Error al procesar SSE de turnos:', error);
      }
    };

    eventSource.onerror = () => {
      eventSource.close();
    };

    return () => {
      eventSource.close();
    };
  }, [AREA, anunciarTurno, aplicarBoard]);

  useEffect(() => {
    return () => {
      if (modalTimeoutRef.current) {
        clearTimeout(modalTimeoutRef.current);
      }
    };
  }, []);

  const esMedico = turnoActual?.modulo_nombre && String(turnoActual.modulo_nombre).toUpperCase().includes('CONSULTORIO');

  return (
    <div className="turnos-container">
      <div className="sala-header-wrapper">
        <Header title={`Sala espera - ${AREA}`} />
      </div>

      <div className="content">
        <div className="left-panel">
          {turnoActual ? (
            <TurnoCard turno={turnoActual} esMedico={esMedico} />
          ) : (
            <div className="media-wrapper">
              <MediaPanel
                videoUrl={`${config.media.baseUrl}/streaming/media/videos/video4.mp4`}
              /></div>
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
          <TurnoList turnos={listaTurnos} />
        </div>
      </div>
    </div>
  );
}

export default TurnosGeneral;
