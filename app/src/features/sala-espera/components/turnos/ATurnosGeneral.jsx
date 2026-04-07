import { useEffect, useState, useRef } from 'react';
import { Header } from '../../../../shared/components/Header/Header';
import TurnoList from '../lista/TurnoList';
import TurnoCard from '../cards/TurnoCard';
import { MediaPanel } from '../../../../shared/components/MediaPanel/MediaPanel'; // <-- IMPORTA TU COMPONENTE AQUÍ
import './SalaEspera.css';
import {
  obtenerTurnos,
  obtenerTurnoLlamado,
} from '../../../../shared/utils/turnosStorage';
import {
  filtrarPendientesMedico,
  filtrarPendientesTriaje,
  ordenarTurnosEnfermeria,
  ordenarTurnosMedico,
} from '../../../../shared/utils/turnosHelpers';

function TurnosGeneral() {
  const [listaTurnos, setListaTurnos] = useState([]);
  const [turnoActual, setTurnoActual] = useState(null);
  const [turnoFijo, setTurnoFijo] = useState(null);
  const [ultimoLlamado, setUltimoLlamado] = useState(null);
  const modalTimeoutRef = useRef(null);

  const hospital = '/img/hospital.webp';

  // Efecto para actualizar la lista lateral
  useEffect(() => {
    const intervaloLista = setInterval(() => {
      const data = obtenerTurnos();
      const pendientesTriaje = ordenarTurnosEnfermeria(filtrarPendientesTriaje(data));
      const pendientesMedico = ordenarTurnosMedico(filtrarPendientesMedico(data));
      setListaTurnos([...pendientesTriaje, ...pendientesMedico]);
    }, 500);

    return () => clearInterval(intervaloLista);
  }, []);

  // Efecto para escuchar nuevos llamados
  useEffect(() => {
    const intervaloLlamados = setInterval(() => {
      const nuevoTurno = obtenerTurnoLlamado();

      if (nuevoTurno?.codigo && nuevoTurno.llamadoEn !== ultimoLlamado) {
        setTurnoActual(nuevoTurno);
        setTurnoFijo(nuevoTurno);
        setUltimoLlamado(nuevoTurno.llamadoEn);

        // NUEVO: 1. Si ya había un temporizador corriendo (ej. del turno A01), lo destruimos.
        if (modalTimeoutRef.current) {
          clearTimeout(modalTimeoutRef.current);
        }

        // NUEVO: 2. Creamos el nuevo temporizador de 6 segs y guardamos su "ID" en la referencia.
        modalTimeoutRef.current = setTimeout(() => {
          setTurnoActual(null);
        }, 6000);
      }
    }, 500);

    return () => clearInterval(intervaloLlamados);
  }, [ultimoLlamado]);

  const esMedico = turnoActual?.area && String(turnoActual.area).toUpperCase() !== 'TRIAJE';

  return (
    <div className="turnos-container">
      <div className="sala-header-wrapper">
        <Header title={"Sala espera"} />
      </div>

      <div className="content">
        <div className="left-panel">
          {turnoActual ? (
            <TurnoCard turno={turnoActual} esMedico={esMedico} />
          ) : (
            /* AQUÍ INTEGRAMOS EL MEDIA PANEL */
            <div className="media-wrapper">
              <MediaPanel videoUrl={"http://172.20.31.164:8080/streaming_copia/streams/embed.php?codigo=TRIAGE-01&overlay=0&muted=0&fit=contain"}/>
              
            </div>
          )}

          <div className="turno-fijo-barra">
            {turnoFijo ? turnoFijo.codigo : '---'}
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